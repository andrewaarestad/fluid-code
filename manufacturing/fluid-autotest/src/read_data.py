# -*- coding: utf-8 -*-
"""
Created on Thu Jul 12 11:53:03 2018

@author: Sasha
"""
## Add initial conditional that looks at the number of test meters. If there is more
# than one, run for loop that changes the test meter each loop

import dill, os, numpy as np, matplotlib.pyplot as plt, datetime

def plot_norms(ls1, ls2):
    als1 = np.array(ls1)
    als2 = np.array(ls2)
    ls1_scl = als1/np.linalg.norm(als1)
    ls2_scl = als2/np.linalg.norm(als2)
    plt.plot(ls1_scl,ls2_scl, 'x')

class Analysis:
    def __init__(self, name): 
        self.name = name
        self.Test_std = []
        self.Ref_FR = []
        self.Test_FR = []
        self.Temp = []
        self.Error = []
        self.SignalStrength = []
        self.Test_FR = []
    def add_Test_std(self, Test_std): 
        self.Test_std.append(Test_std)
    def add_Test_FR(self, Test_FR): 
        self.Test_FR.append(Test_FR)
    def add_Ref_FR(self,Ref_FR):
        self.Ref_FR.append(Ref_FR)
    def add_Temp(self,Temp):
        self.Temp.append(Temp)
    def add_Error(self,Error):
        self.Error.append(Error)
    def add_SignalStrength(self,SignalStrength):
        self.SignalStrength.append(SignalStrength)
        
class TestRuns:
    def __init__(self, name): 
        self.name = name
        self.Ref_FR = []
        self.Ref_Time = []
        self.Test_FR = []
        self.Test_Time = []
        self.Temp = []
        self.SignalStrength = []
    def add_Test_FR(self, Test_FR): 
        self.Test_FR.append(Test_FR)
    def add_Test_Time(self, Test_Time):
        self.Test_Time.append(Test_Time)
    def add_Ref_FR(self,Ref_FR):
        self.Ref_FR.append(Ref_FR)
    def add_Ref_Time(self,Ref_Time):
        self.Ref_Time.append(Ref_Time)
    def add_Temp(self,Temp):
        self.Temp.append(Temp)
    def add_Error(self,Error):
        self.Error.append(Error)
    def add_SignalStrength(self,SignalStrength):
        self.SignalStrength.append(SignalStrength)

dirpath = os.getcwd()

aRef_flow_rate = np.array([])
aRef_time = np.array([])
aTest_time = np.array([])
aTest_flow_rate = np.array([])
aTest_sigstr = np.array([])
aThermo_temp = np.array([])
aThermo_time = np.array([])
aPair_ref = np.array([])
aPair_test = np.array([])

Trends = Analysis('Analyzing general data trends')
t = 0
# inititating the list Tests which holds objects of the TestRuns class
Tests = []
for root, dirs, files in os.walk(dirpath+'/data/Test_Runs', topdown=False):
    for name in files:
        if '.pkl' in name:
            path = (os.path.join(root, name))
            with open(path, 'rb') as f:
                Reference_M = dill.load(f)
                Fluid_M = dill.load(f) 
                Thermo = dill.load(f)
                Measured_Pair = dill.load(f)
#                aPair_ref = np.append(aPair_ref, np.array(Measured_Pair.Ref_FR) )
#                aPair_test = np.append(aPair_test, np.array(Measured_Pair.Test_FR))
#                aRef_flow_rate = np.append(aRef_flow_rate, np.array(Reference_M.flow_rate))
#                aRef_time = np.append(aRef_time, np.array(Reference_M.python_timestamp))
         
                Tests.append(TestRuns('Test_'+str(t)))
                try:
                    Tests[t].add_Test_FR(Fluid_M.output_flow_rate)
                    Tests[t].add_Test_Time(Fluid_M.python_timestamp)
#                    Tests[t].add_SignalStrength()
                except AttributeError:
                    for k in range(len(Fluid_M)):
                        Tests[t].add_Test_FR(Fluid_M[k].output_flow_rate)
                        Tests[t].add_Test_Time(Fluid_M[k].python_timestamp) 
#                        Tests[t].add_SignalStrength()
                Tests[t].add_Ref_FR(Reference_M.flow_rate)
                Tests[t].add_Ref_Time(Reference_M.python_timestamp)
                Tests[t].add_Temp(Thermo.Temp)
                
                
                t = t + 1
                
#                try:
#                    aTest_time = np.append(aTest_time, np.array(Fluid_M.python_timestamp))
#                    aTest_flow_rate = np.append(aTest_flow_rate, np.array(Fluid_M.output_flow_rate))
#                    aTest_sigstr = np.append(aTest_sigstr, np.array(Fluid_M.raw_flow_rate))
#                except AttributeError:
#                    for amk in range(len(Fluid_M)):
#                        aTest_time = np.append(aTest_time, np.array(Fluid_M[amk].python_timestamp))
#                        aTest_flow_rate = np.append(aTest_flow_rate, np.array(Fluid_M[amk].output_flow_rate))
#                        aTest_sigstr = np.append(aTest_sigstr, np.array(Fluid_M[amk].raw_flow_rate))
#                aThermo_temp = np.append(aThermo_temp, np.array(Thermo.Temp))
#                aThermo_time = np.append(aThermo_time, np.array(Thermo.Test_time))
                
                ##
                # Analyze trends for each test
                Trends.add_Test_std(np.std(aTest_flow_rate))
                Trends.add_Ref_FR(np.mean(aRef_flow_rate))
                Trends.add_Test_FR(np.mean(aTest_flow_rate))
                Trends.add_Temp(np.mean(aThermo_temp))
                print(np.mean(aThermo_temp))
                Trends.add_Error(np.mean(aPair_test-aPair_ref))
                Trends.add_SignalStrength(np.mean(aTest_sigstr))

directory = datetime.datetime.now().strftime("%Y-%m-%dT%H.%M")
directory = './data/Analysis_Script/'+directory
if not os.path.exists(directory):
    os.makedirs(directory)
    
save_path = directory
arrayfilename = datetime.datetime.now().strftime("%Y-%m-%d")


###############################################################################
######################## Plots ################################################
###############################################################################

## Adjust so that plots are created for each Reference and Test meter pair.
###############################################################################
# Plot 1, Reference flow rate vs Test flow rate               
maxval = np.amax(np.append(aPair_ref,aPair_test))
lin_slpe_one = np.linspace(0, maxval, num = 100)
plt.plot(aPair_ref, aPair_test) 
plt.plot (lin_slpe_one, lin_slpe_one)
plt.xlabel('Reference Flow Rate')
plt.ylabel('Test Flow Rate')
plt.title('Test vs Ref flow rates')
plt.savefig(save_path + '/Plot1_'+arrayfilename + '.png')
###############################################################################


# Plot 2: Various analysis plots
a1 = Trends.Test_std
a2 = Trends.Ref_FR
a3 = Trends.Temp
a4 = Trends.Error
a5 = Trends.SignalStrength
a6 = Trends.Test_FR
plt.savefig(save_path + '/Plot2_'+arrayfilename + '.png')

# Plot3: 
plt.plot(a2,a4, 'x')
plt.xlabel('Flow Rate')
plt.ylabel('Error')
plt.title('Flow rate vs Error Rate')
plt.savefig(save_path + '/Plot3_'+arrayfilename + '.png')

plt.plot(a2,a1, 'x')
plt.xlabel('Flow Rate')
plt.ylabel('Std. Dev')
plt.title('Flow Rate vs Std. Dev')
plt.savefig(save_path + '/Plot4_'+arrayfilename + '.png')


plot_norms(a2[2:],a4[2:])
plot_norms(a3[2:],a4[2:])





# Plot4:
# Be able to Flow rate vs Error and Temperature ()
plt.figure()
plt.plot(aTest_time, np.array(Measured_Pair.Ref_FR))
plt.plot(aTest_time, np.array(Measured_Pair.Test_FR))
plt.xlabel('Time (s)')
plt.ylabel('Flow Rate (gal/min)')
plt.ylim(ymin=0)
plt.title('Plots of measured pairs')
plt.savefig(save_path + '/Plot4_' + arrayfilename + '.png')

X = Trends.Ref_FR
Y = Trends.Error
temp = Trends.Temp

X = np.array([ 1 , 2 , 4 ,5])
Y = np.array([ 1 , 2 , 3 ,6])

N = 21
cmap = plt.get_cmap('jet',N)
fig = plt.figure(figsize=(8,6))
ax1 = fig.add_axes([0.10,0.10,0.70,0.85])


vocabulary = np.array([1 , 2 , 3, 0])/np.max(np.array([1,2,3,0]))
my_colors = {1:'red',2:'green',3:'blue'}

ax1.scatter(X , Y, c = vocabulary, cmap = 'jet') 
norm = plt.colors.Normalize(vmin=0,vmax=1)
sm = plt.cm.ScalarMappable(cmap=cmap, norm=norm)
sm.set_array([])
plt.colorbar(sm, ticks=np.linspace(0,1,N),boundaries=np.arange(-0.05,1.1,.1))

plt.xlabel('Flow Rate (GPM)')
plt.ylabel('Error (GPM)')

plt.show()

#https://matplotlib.org/2.0.2/api/colors_api.html






   

