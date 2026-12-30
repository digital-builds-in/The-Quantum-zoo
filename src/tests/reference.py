#!/usr/bin/env python3
"""Checks the site's arithmetic against a separate implementation in NumPy/SciPy. Run: python3 tests/reference.py"""
import json, math, random, subprocess, os, sys
import numpy as np
from scipy.special import eval_genlaguerre, lpmv
from scipy.integrate import quad
os.chdir(os.path.dirname(os.path.abspath(__file__)))
rng = random.Random(7)
I = np.eye(2); X = np.array([[0,1],[1,0]]); Y = np.array([[0,-1j],[1j,0]]); Z = np.diag([1,-1])
P0 = np.diag([1,0]); P1 = np.diag([0,1])
FIXED = {'X':X,'Y':Y,'Z':Z,'H':(X+Z)/math.sqrt(2),'S':np.diag([1,1j]),'T':np.diag([1,np.exp(1j*math.pi/4)])}
def kron(ms):
    out = np.eye(1)
    for m in ms: out = np.kron(out, m)
    return out
def full(o, n):
    if o['g']=='CCNOT' or o.get('controls'):
        # identity, plus (U - 1) applied only where every control reads 1
        cs = [o['c'], o['c2']] if o['g']=='CCNOT' else o['controls']
        a = [I]*n
        for c in cs: a[c] = P1
        a[o['t']] = (X if o['g']=='CCNOT' else FIXED[o['g']]) - I
        return np.eye(2**n) + kron(a)
    if o['g'] in ('CNOT','CZ'):
        U = X if o['g']=='CNOT' else Z
        a = [I]*n; a[o['c']] = P0
        b = [I]*n; b[o['c']] = P1; b[o['t']] = U
        return kron(a) + kron(b)
    if o['g']=='R':
        S = {'x':X,'y':Y,'z':Z}[o['axis']]
        U = math.cos(o['angle']/2)*I - 1j*math.sin(o['angle']/2)*S
    else: U = FIXED[o['g']]
    m = [I]*n; m[o['t']] = U
    return kron(m)
def rand_op(n):
    k = rng.choice(['X','Y','Z','H','S','T','R','CNOT','CZ'] if n>1 else ['X','Y','Z','H','S','T','R'])
    t = rng.randrange(n)
    others = [q for q in range(n) if q!=t]
    if n==3 and rng.random()<.15: return {'g':'CCNOT','c':others[0],'c2':others[1],'t':t}
    if n>1 and k in FIXED and rng.random()<.2: return {'g':k,'t':t,'controls':rng.sample(others, rng.randrange(1,len(others)+1))}
    if k in ('CNOT','CZ'): return {'g':k,'c':rng.choice([q for q in range(n) if q!=t]),'t':t}
    if k=='R': return {'g':'R','axis':rng.choice('xyz'),'angle':rng.uniform(-7,7),'t':t}
    return {'g':k,'t':t}
circuits = []
for i in range(600):
    n = 1 + i % 3
    circuits.append({'n':n,'ops':[rand_op(n) for _ in range(rng.randrange(1,14))],'a':rng.uniform(0,6),'b':rng.uniform(0,6)})
# tunnelling solver: the same Crank-Nicolson step with a dense linear solve
N, dx, dt = 240, .25, .1
x = np.arange(N)*dx; V = np.where((x>=30)&(x<31.5), 1.0, 0.0)
psi = np.exp(-(x-18)**2/(4*4**2))*np.exp(1j*1.2*x); psi[0]=psi[-1]=0; psi /= math.sqrt(np.sum(abs(psi)**2)*dx)
steps = 60
req = {'circuits':circuits,'cn':{'N':N,'dx':dx,'dt':dt,'V':V.tolist(),'re':psi.real.tolist(),'im':psi.imag.tolist(),'steps':steps},
 'planeT':[[E,V0,a] for E in (.3,.8,1.3) for V0 in (.5,1.0,2.0) for a in (.5,1.5,3)],
 'orbital':[[n,l,m,r,c] for n in range(1,6) for l in range(n) for m in range(l+1) for r,c in [(0.7,-.6),(3.1,.2),(9,.93)]],
 'rs':[0.25,1,3.5,10,40],'cos':[-1,-.3,0,.8,1]}
# ---------- 5.0 inputs
tri = [['well',{'L':1.3},300],['harmonic',{'w':1.7},300],['finite',{'V0':10,'a':1},400]]
fin = [[V0,a] for V0 in (1,5,10,30) for a in (.3,1,2)]
bar = [[E,V0,a] for E in (.3,2,9.5,25) for V0 in (1,10) for a in (.2,.5,1.2)]
wave = [complex(rng.gauss(0,1),rng.gauss(0,1)) for _ in range(64)]
C = lambda: [rng.uniform(-3,3), rng.uniform(-3,3)]
eigs = [[[C(),C()],[C(),C()]] for _ in range(300)]
noisy = []
for i in range(60):
    noisy.append({'ops':[rand_op(3) for _ in range(rng.randrange(1,9))],'ch':[[rng.choice(['bit flip','phase flip','depolarising','amplitude damping']),rng.random(),rng.randrange(3)] for _ in range(4)]})
kin = []
for i in range(200):
    a,b = rng.uniform(0,500), rng.uniform(0,500); M = a+b+rng.uniform(1,3000)
    kin.append([M,a,b,rng.uniform(0,5*M),rng.uniform(0,math.pi)])
req.update(tri=tri,finite=fin,barrier=bar,fft={'re':[z.real for z in wave],'im':[z.imag for z in wave]},eig=eigs,noise=noisy,kin=kin)
js = json.loads(subprocess.run(['node','jsout.js'],input=json.dumps(req),capture_output=True,text=True,check=True).stdout)
fails = []; checks = 0
def near(name, a, b, tol=1e-9):
    global checks; checks += 1
    if not np.allclose(a, b, atol=tol, rtol=tol): fails.append((name, np.round(a,8).tolist() if np.size(a)<9 else 'array'))
for c, r in zip(circuits, js['circuits']):
    n = c['n']; s = np.zeros(2**n, complex); s[0] = 1
    for o in c['ops']:
        U = full(o, n); near('unitary', U.conj().T@U, np.eye(2**n)); s = U@s
    near('state', [complex(*a) for a in r['state']], s)
    rho = np.outer(s, s.conj()).reshape([2]*(2*n))
    for q in range(n):
        t = rho
        for k in reversed([k for k in range(n) if k!=q]):
            t = np.trace(t, axis1=k, axis2=k+t.ndim//2)
        near('bloch', r['bloch'][q], [np.trace(t@P).real for P in (X,Y,Z)], 1e-8)
        ev = [e for e in np.linalg.eigvalsh(t) if e>1e-12]
        near('entropy', r['entropy'][q], -sum(e*math.log2(e) for e in ev), 1e-6)
    if n==2:
        R = np.outer(s, s.conj()); YY = np.kron(Y,Y)
        lam = np.sort(np.sqrt(np.abs(np.linalg.eigvals(R@YY@R.conj()@YY).real)))[::-1]   # Wootters
        near('concurrence', r['concurrence'], max(0, lam[0]-sum(lam[1:])), 1e-6)
        T = np.array([[np.trace(R@np.kron(a,b)).real for b in (X,Y,Z)] for a in (X,Y,Z)])
        u = np.sort(np.linalg.eigvalsh(T.T@T))[::-1]                                  # Horodecki
        near('chsh', r['chsh'], 2*math.sqrt(u[0]+u[1]), 1e-6)
        sig = lambda t: math.sin(t)*X + math.cos(t)*Z
        near('correlation', r['corr'], np.trace(R@np.kron(sig(c['a']), sig(c['b']))).real)
# Crank-Nicolson
m = N-2
H = np.zeros((m,m))
for j in range(m):
    H[j,j] = 1/dx**2 + V[j+1]
    if j: H[j,j-1] = H[j-1,j] = -1/(2*dx**2)
A = np.eye(m)+0.5j*dt*H; B = np.eye(m)-0.5j*dt*H
v = psi[1:-1].copy()
for _ in range(steps): v = np.linalg.solve(A, B@v)
got = np.array(js['cn']['re'])+1j*np.array(js['cn']['im'])
near('crank-nicolson', got[1:-1], v, 1e-9)
near('norm kept', np.sum(abs(got)**2)*dx, 1.0, 1e-9)
# barrier formula against a transfer-matrix solution of the same barrier
for (E,V0,a), T in zip(req['planeT'], js['planeT']):
    k = math.sqrt(2*E); q = np.emath.sqrt(2*(E-V0))
    if abs(E-V0)<1e-9: continue
    # match value and slope at x=0 and x=a
    M = np.array([[-1,1,1,0],[1j*k,1j*q,-1j*q,0],[0,np.exp(1j*q*a),np.exp(-1j*q*a),-np.exp(1j*k*a)],[0,1j*q*np.exp(1j*q*a),-1j*q*np.exp(-1j*q*a),-1j*k*np.exp(1j*k*a)]])
    sol = np.linalg.solve(M, np.array([1,1j*k,0,0]))
    near('barrier', T, abs(sol[3])**2, 1e-9)
# hydrogen functions
for (n,l,mm,r,c),(Rv,Pv) in zip(req['orbital'], js['orbital']):
    rho = 2*r/n
    near('radial', Rv, rho**l*math.exp(-rho/2)*eval_genlaguerre(n-l-1,2*l+1,rho))
    near('legendre', abs(Pv), abs(lpmv(mm,l,c)))
# rates
K = js['K']
for rs, sig, row in zip(req['rs'], js['sigma'], js['dsigma']):
    s = rs*rs; beta = math.sqrt(1-4*K['mmu']**2/s)
    f = lambda c: K['alpha']**2/(4*s)*beta*(1+c*c+(1-beta*beta)*(1-c*c))*K['hc2']
    near('dsigma', row, [f(c) for c in req['cos']])
    near('sigma = integral of dsigma', sig, 2*math.pi*quad(f,-1,1)[0], 1e-9)
for (M,mm), W in zip([(K['mmu'],K['me']),(K['mtau'],K['mmu'])], js['width']):
    spec = lambda E: K['GF']**2/(12*math.pi**3)*math.sqrt(max(0,E*E-mm*mm))*(3*E*(M*M+mm*mm)-4*M*E*E-2*M*mm*mm)
    integral = quad(spec, mm, (M*M+mm*mm)/(2*M), epsabs=0, epsrel=1e-12)[0]
    near('width = integral of electron spectrum', W/integral, 1.0, 1e-7)
# ---------- 5.0 comparisons
from scipy.linalg import eigh_tridiagonal
from scipy.optimize import brentq
for (kind,o,n), E in zip(tri, js['tri']):
    if kind=='well': a_,b_,V = 0.0,o['L'],lambda x,h: 0*x
    elif kind=='harmonic': R=9/math.sqrt(o['w']); a_,b_,V = -R,R,lambda x,h: o['w']**2*x*x/2
    else: continue
    h=(b_-a_)/(n+1); xs=a_+h*np.arange(1,n+1)
    ev = eigh_tridiagonal(1/h**2+V(xs,h), np.full(n-1,-.5/h**2), select='i', select_range=(0,2))[0]
    near('tridiagonal eigenvalues', E, ev, 1e-8)
# finite well: independent root search of the matching condition psi'/psi = -kappa
for (V0,a), got in zip(fin, js['finite']):
    roots=[]
    for parity in (0,1):
        f=lambda E: (lambda k,q: (k*math.sin(k*a)-q*math.cos(k*a)) if parity==0 else (k*math.cos(k*a)+q*math.sin(k*a)))(math.sqrt(2*E), math.sqrt(2*(V0-E)))
        g=np.linspace(1e-9,V0-1e-9,4000); v=[f(e) for e in g]
        roots += [brentq(f,g[i],g[i+1],xtol=1e-13) for i in range(len(g)-1) if v[i]*v[i+1]<0]
    near('finite well count', len(got), len(roots)); near('finite well energies', got, sorted(roots), 1e-8)
# finite well grid result against a very fine SciPy diagonalisation of the same potential
a0,V0=1.0,10.0; L_=8.0; n_=12000; h=2*L_/(n_+1); xs=-L_+h*np.arange(1,n_+1)
Vc=V0*(1-np.clip(np.minimum(xs+h/2,a0)-np.maximum(xs-h/2,-a0),0,None)/h)
near('finite well grid', js['tri'][2], eigh_tridiagonal(1/h**2+Vc, np.full(n_-1,-.5/h**2), select='i', select_range=(0,2))[0], 3e-3)
for (E,V0,a), (num,exact) in zip(bar, js['barrier']):
    k=math.sqrt(2*E); q=np.emath.sqrt(2*(E-V0))
    M=np.array([[-1,1,1,0],[1j*k,1j*q,-1j*q,0],[0,np.exp(1j*q*a),np.exp(-1j*q*a),-np.exp(1j*k*a)],[0,1j*q*np.exp(1j*q*a),-1j*q*np.exp(-1j*q*a),-1j*k*np.exp(1j*k*a)]])
    t=abs(np.linalg.solve(M,np.array([1,1j*k,0,0]))[3])**2
    near('solver barrier exact', exact/t, 1, 1e-9); near('solver barrier numeric', num/t, 1, 1e-5)
F=np.fft.fftshift(np.fft.fft(np.array(wave)))/math.sqrt(len(wave))
near('dft', np.array(js['fft']['re'])+1j*np.array(js['fft']['im']), F, 1e-9)
cx_=lambda p: complex(*p)
for A,e in zip(eigs, js['eig']):
    M=np.array([[cx_(v) for v in r] for r in A]); w=np.linalg.eigvals(M)
    got=[cx_(v) for v in e['values']]
    near('eigenvalues', sorted(got,key=lambda z:(round(z.real,6),z.imag)), sorted(w,key=lambda z:(round(z.real,6),z.imag)), 1e-7)
    for lam,v in zip(got,e['vectors']):
        v=np.array([cx_(x) for x in v]); near('eigenvector', M@v, lam*v, 1e-7)
def kraus(kind,p):
    I=np.eye(2)
    if kind=='bit flip': return [math.sqrt(1-p)*I, math.sqrt(p)*X]
    if kind=='phase flip': return [math.sqrt(1-p)*I, math.sqrt(p)*Z]
    if kind=='depolarising': return [math.sqrt(1-p)*I]+[math.sqrt(p/3)*P for P in (X,Y,Z)]
    return [np.array([[1,0],[0,math.sqrt(1-p)]]), np.array([[0,math.sqrt(p)],[0,0]])]
for c,r in zip(noisy, js['noise']):
    s=np.zeros(8,complex); s[0]=1
    for o in c['ops']: s=full(o,3)@s
    rho=np.outer(s,s.conj())
    for kind,p,q in c['ch']:
        Ks=[np.kron(np.kron(np.eye(2**q),K),np.eye(2**(2-q))) for K in kraus(kind,p)]
        near('kraus completeness', sum(K.conj().T@K for K in Ks), np.eye(8))
        rho=sum(K@rho@K.conj().T for K in Ks)
    near('density matrix', [[cx_(v) for v in row] for row in r], rho, 1e-9)
for (M,a,b,p,th), two, d in zip(kin, js['two'], js['dec']):
    # solve energy conservation for the momentum numerically
    pstar=brentq(lambda k: math.hypot(k,a)+math.hypot(k,b)-M, 0, M, xtol=1e-12)
    near('two-body momentum', two['p']/pstar, 1, 1e-9)
    beta=p/math.hypot(p,M); g=1/math.sqrt(1-beta*beta)
    L4=np.array([[g,g*beta,0],[g*beta,g,0],[0,0,1]])
    one=L4@np.array([math.hypot(pstar,a), pstar*math.cos(th), pstar*math.sin(th)])
    near('boosted daughter', np.array(d['one'])/M, one/M, 1e-8)
print(f'{checks} comparisons, {len(fails)} failures')
for f in fails[:10]: print('  FAIL', f)
sys.exit(1 if fails else 0)
