"""Construct the two original skull meshes. Run from the project root with numpy and VTK."""
import numpy as np
import vtk
from vtk.util.numpy_support import numpy_to_vtk, vtk_to_numpy
import struct
def ramp(a,lo,hi):
    t=np.clip((a-lo)/(hi-lo),0,1)
    return t*t*(3-2*t)
def merge(a,b,r=.08):
    return np.minimum(a,b)-.25/r*np.maximum(r-np.abs(a-b),0)**2
def carve(a,b,r=.025):return -merge(-a,b,r)
def sculpt(x,y,z,jaw=False,paint=False):
    x=abs(x)
    def oval(cx,cy,cz,a,b,c,r=0,p=2):
        u=x-cx;v=y-cy
        return ((abs((u*np.cos(r)+v*np.sin(r))/a)**p+
                 abs((v*np.cos(r)-u*np.sin(r))/b)**p+abs((z-cz)/c)**p)**(1/p)-1)*min(a,b,c)
    if jaw:
        chin=oval(0,-1.048,.454,.468,.161,.336,0,2.45)
        side=oval(.45,-.862,.173,.119,.306,.205,-.35)
        band=oval(.354,-.985,.332,.187,.139,.247,-.25)
        s=merge(merge(chin,band,.105),side,.11)
        return np.full_like(s,1.) if paint else s
    dome=oval(0,.331,-.075,.933,.956,.879)
    mid=oval(0,-.127,.193,.747,.665,.555)
    cheek=oval(.661,-.306,.42,.25,.151,.27,.2)
    arch=oval(.779,-.103,.233,.125,.249,.237)
    nose=oval(0,-.272,.666,.19,.271,.22)
    muzzle=oval(0,-.545,.515,.475,.21,.318,0,2.6)
    s=merge(merge(dome,mid,.21),merge(nose,muzzle,.073),.13)
    s=merge(s,merge(cheek,arch,.115),.118)
    # Bone follows the top edge of each orbit, with a sloped outer corner.
    brow=oval(.378,.244,.648,.394,.1,.111,.33)
    s=merge(s,brow,.115)
    socket=oval(.414,.006,.694,.329,.304,.34,.25,2.33)
    socket=np.maximum(socket, (y-.165-(x-.136)*.335)*.84)
    s=carve(s,socket,.035)
    nasal=oval(.053,-.38,.813,.101,.169,.177,.266)
    s=carve(s,nasal,.016)
    # Tuck in below the cheeks.
    s=carve(s,oval(.66,-.594,.416,.144,.146,.236),.035)
    if paint:
        ink=ramp(socket,.034,-.005)*ramp(z,.67,.495)
        ink=np.maximum(ink,ramp(nasal,.013,-.007)*ramp(z,.841,.755))
        return 1-ink
    return s
def mesh(lower,decimation):
    step=.014 if not lower else .012
    origin=(-1.12,-1.34 if lower else -.9,-1.06)
    end=(1.12,-.45 if lower else 1.45,1.09)
    x,y,z=[np.arange(start,stop,step,dtype=np.float32) for start,stop in zip(origin,end)]
    dens=np.empty((z.size,y.size,x.size),np.float32)
    for i in range(0,len(z),10):
        dens[i:i+10]=sculpt(x[None,None,:],y[None,:,None],z[i:i+10,None,None],lower)
    grid=vtk.vtkImageData();grid.SetDimensions(x.size,y.size,z.size);grid.SetOrigin(*origin);grid.SetSpacing(step,step,step)
    grid.GetPointData().SetScalars(numpy_to_vtk(dens.ravel(),deep=True))
    edges=vtk.vtkFlyingEdges3D();edges.SetInputData(grid);edges.SetValue(0,0.);edges.Update()
    adapt=vtk.vtkQuadricDecimation();adapt.SetInputConnection(edges.GetOutputPort());adapt.SetTargetReduction(1-decimation/edges.GetOutput().GetNumberOfCells());adapt.Update()
    result=adapt.GetOutput()
    pos=vtk_to_numpy(result.GetPoints().GetData()).copy()
    idx=vtk_to_numpy(result.GetPolys().GetConnectivityArray()).reshape(-1,3).copy()
    norm=np.empty_like(pos)
    for k in range(3):
        shift=np.eye(3)[k]*.016
        norm[:,k]=sculpt(*(pos+shift).T,lower)-sculpt(*(pos-shift).T,lower)
    norm/=np.maximum(1e-6,np.linalg.norm(norm,axis=1)[:,None])
    a,b,c=pos[idx].transpose(1,0,2)
    bad=(np.cross(b-a,c-a)*norm[idx[:,0]]).sum(axis=1)<0
    idx[bad]=idx[bad,::-1]
    # Soft, baked occlusion using local field samples.
    shadow=np.zeros(len(pos))
    for distance,weight in zip([.05,.11,.19,.34],[.22,.19,.17,.13]):
        d=sculpt(*(pos+distance*norm).T,lower)
        shadow+=weight*np.clip(1-d/distance,0,1)
    brightness=(1-shadow)*sculpt(*pos.T,lower,True)
    print('vertices',len(pos),'triangles',len(idx))
    return struct.pack('<II',len(pos),idx.size)+np.int16(pos*22000).tobytes()+np.int8(norm*127).tobytes()+np.uint8(brightness*255).tobytes()+idx.astype('<u2').tobytes()
with open('docs/ivory.bin','wb') as f:
    f.write(mesh(False,20500))
    f.write(mesh(True,3400))
