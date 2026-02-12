import queue, time, datetime
import numpy as np
import matplotlib.pyplot as plt
from mpl_toolkits.axes_grid1 import host_subplot
import mpl_toolkits.axisartist as AA
from src.models.SerialLogger_Classes import Blancett_Meter, Test_Meter, Paired_Measurements, Thermo_Measurements, FpgaValues


from src.formats.FluidPacketDecoder import FluidPacketDecoder

#%% (1) FluidPacketDecoder class
q = queue.Queue(1000) # Initiate queue for data threading


#%% (2) Functions

def store_meter_output(mtuple, referenceMeter, fluidMeter, time_elapsed):
    # took out variables: DEV_IDS, NTest_Meters
    # coniditional on the order of the identifier that distinguishes test and   
    # reference meters in the output string
    if int(mtuple[1]) == 2:
        referenceMeter.add_time(float(mtuple[2]))
        referenceMeter.add_flow_rate(float(mtuple[3]))
        referenceMeter.add_accum(mtuple[4])
        referenceMeter.add_python_timestamp1(time_elapsed)
    if int(mtuple[1]) == 1:
#        device_identifier = mtuple[3]
#        if device_identifier not in DEV_IDS:
#            DEV_IDS.append(device_identifier)
#        ind = DEV_IDS.index(device_identifier)
#        if ind > NTest_Meters:
#            print('Additional Test Meter plugged in. Adjust test script')
        ############ figure out order ####################
        fluidMeter.add_raw_timestamp(float(mtuple[4]))
        fluidMeter.add_timestamp(float(mtuple[5]))
        fluidMeter.add_version(mtuple[6])
        fluidMeter.add_raw_flow_rate(float(mtuple[7]))
        fluidMeter.add_output_flow_rate(float(mtuple[8]))
        ## acccumulation is index nine
        fluidMeter.add_signal_strength(float(mtuple[10]))
        fluidMeter.add_signal_strength_metric(float(mtuple[11]))
        fluidMeter.add_raw_temperature(float(mtuple[12]))
        fluidMeter.add_output_temperature(float(mtuple[12]))
        # add accumulation class
        fluidMeter.add_python_timestamp2(time_elapsed)


def plot_live_data(obj1, obj2):
    if (len(obj1.python_timestamp) > 1 and len(obj2.python_timestamp) > 1):
        Ave_Error = np.mean(np.array(obj1.raw_flow_rate)) - np.mean(np.array(obj2.flow_rate))
        Test_stdev = np.std(np.array(obj1.raw_flow_rate))
#        plt.title("Error: " + str(Ave_Error)+ ", std: " +str(Test_stdev))
#        plt.xlabel('Time(s)')
#        plt.ylabel('Flow Rate (gpm)')
#        plt.plot(np.array(obj1.python_timestamp),np.array(obj1.raw_flow_rate))
#        plt.plot(np.array(obj2.python_timestamp),np.array(obj2.flow_rate))
#        
        host = host_subplot(111, axes_class=AA.Axes)
        plt.subplots_adjust(right=0.75)
        par2 = host.twinx()   
        offset = 60
        new_fixed_axis = par2.get_grid_helper().new_fixed_axis
        par2.axis["right"] = new_fixed_axis(loc="right", axes=par2, offset=(offset, 0))
        par2.axis["right"].toggle(all=True)
        if np.max(obj1.raw_flow_rate) > np.max(obj2.flow_rate):
            host.set_ylim(0, np.max(obj1.raw_flow_rate))
        if np.max(obj2.flow_rate) > np.max(obj1.raw_flow_rate):
            host.set_ylim(0, np.max(obj2.flow_rate))
        par2.set_ylim(np.min(obj1.signal_strength), np.max(obj1.signal_strength))
        host.set_xlabel("Time (s)")
        host.set_ylabel("Flow Rate (gal/min)")
        par2.set_ylabel("Signal Strength")

        p1, = host.plot(np.array(obj1.python_timestamp), np.array(obj1.raw_flow_rate), label="Test Flow Rate")
        p2, = host.plot(np.array(obj2.python_timestamp), np.array(obj2.flow_rate), label="Reference Flow Rate")
        p3, = par2.plot(np.array(obj1.python_timestamp), np.array(obj1.signal_strength), label="Signal Strength")    
        host.legend()
        host.axis["left"].label.set_color(p1.get_color())
        par2.axis["right"].label.set_color(p3.get_color())
        
        plt.draw()
        plt.show()






            
class SerialLogger:
    def __init__(self):
        print("Starting")

    def run(self):
        # self.serialRead()
        self.collectData()




        
    def collectData(self):
        print('starting to collect data')
        ########## Include the length of the test in the JSON file ############
        #### Add conditional for length_test and timeout (incorporate into test run lines)
        
        filename = datetime.datetime.now().strftime("%Y-%m-%dT%H.%M") + "_METER_TEST.txt"
        datafile = open(self.outputFilePath + filename, 'a')
                
        # Initiate classes
        self.Reference_M = Blancett_Meter('Reference')
        self.Fluid_M = list()
        self.Raw_Val_M = FpgaValues('RawValues')
        for i in range(self.Num_Test_Meters):
            strF = 'Fluid_M_' + str(i)
            self.Fluid_M.append(Test_Meter(strF))

        self.Thermo = Thermo_Measurements('Thermocouple_readings')
        self.Pairs = Paired_Measurements('Paired Measurements')
        start_time = time.time() # have python pull the current time
        time_elapsed = 0 # initiate the time elapsed variable        ### temporary list, device ID's?
        ls_dev_ids = []
        decoder = FluidPacketDecoder()
        
        TimeSeriesRun = True  ############## Change this so it reads JSON file and changes based off that
        New_Test = True # New_Test is a boolean that is used to cycle the clock to keep track of the test runs
        Run_Number = 0
        


#%% (4) Begin For loop for the test run
#%%
        start_time1 = time.time()
        while True:
            time_elapsed = time.time() - start_time1 # total time elapsed across the test

            if TimeSeriesRun:
                if Run_Number > (len(self.test_run_list) -1):
                    TimeSeriesRun = False
                    break
                else:
                    test_run = self.test_run_list[Run_Number]
                    test_name = test_run['name'] # test identifier
                    runs = test_run['iterations'] # number of test runs that need to be looped through
                    Run_Number = Run_Number + 1
                    for it3 in range(int(runs)):
                        if New_Test:
                            start_time2 = time.time()
                            New_Test = False      
                        test_repo = self.test_characteristics[test_name]['timeseries'] 
                        print(test_repo[0])
                        if 'flowRate' in test_repo[0]:
                            test_duration = self.test_characteristics[test_name]['duration']
                            it4 = 0
                        if 'function' in test_repo[0]:
                            test_duration = test_repo[0]['function']['totalDuration'] 
                        #target_flowrate = 0
                        while (time.time()-start_time2) < test_duration:
                            time_elapsed = time.time() - start_time1 # total time elapsed across the test
                            current_time = time.time() - start_time2
                            if 'flowRate' in test_repo[0]:
                                ################ replace part in between with function
                                if ((it4 != len(test_repo)-1) and (current_time < test_repo[it4+1]['t'])):
                                    time_ind = test_repo[it4]['t']
                                if ((it4 != len(test_repo)-1 and (current_time > test_repo[it4+1]['t']))):
                                    time_ind = test_repo[it4]['t']
                                    it4 = it4 + 1
                                if it4 == len(test_repo)-1:
                                    time_ind = test_duration
                                #previous_flowrate = target_flowrate
                                target_flowrate = float(test_repo[it4]['flowRate'])
                                ethernetTargetWrite('10.1.10.68', target_flowrate)
                                ############## replace part in between with function
                                line = q.get(True, 10)
                                
                
                                if(isinstance(line,str)):
                                    print(line)
                                    plot_live_data(self.Fluid_M[0], self.Reference_M)
                                    if "$PFLDDATA" in line:
                                        datafile.write(line + "/n")
                                        Measurements_tuple = line.split(",")
                                        store_meter_output(Measurements_tuple, self.Reference_M, self.Fluid_M[0], time_elapsed)
                                    if len(line) == 3:
                                        datafile.write(line+'\n')
                                        self.Thermo.add_Test_time_temp(time_elapsed)
                                        self.Thermo.add_Temp(float(line)/10)
                                if(isinstance(line,bytes) and len(line) == 1):
                                    decoder.received(line, self.Raw_Val_M) # run packet constructor       
                                
                            if 'function' in test_repo[0]:
                                fheader =  test_repo[0]['function']
                                function_type = fheader['type']
                                #print("Test Type: " + str(function_type))
                                if function_type == 'linear':
                                    number_points = round((fheader['totalDuration'])/fheader['stepDuration'])
                                    flow_array = np.linspace(fheader['startValue'],fheader['endValue'],number_points+1)
                                    time_array = np.linspace(0, fheader['totalDuration'], number_points+1)
                                    index1 = find_nearest(time_array,current_time)
                                    #previous_flowrate = target_flowrate
                                    target_flowrate = flow_array[index1] ###### outputs target flow rate    
                                    ethernetTargetWrite('10.1.10.68', target_flowrate)
                                    ################### replace part in between with a function
                                    line = q.get(True, 10)                                                
                                       
                                    if(isinstance(line,str)):
                                        print(line)
                                        plot_live_data(self.Fluid_M[0], self.Reference_M)
                                        if "$PFLDDATA" in line:
                                            datafile.write(line + "\n")
                                            Measurements_tuple = line.split(",")
                                            store_meter_output(Measurements_tuple, self.Reference_M, self.Fluid_M[0], time_elapsed)
                                        if len(line) == 3:
                                            datafile.write(line+'\n')
                                            self.Thermo.add_Test_time_temp(time_elapsed)
                                            self.Thermo.add_Temp(float(line)/10)
                                    if(isinstance(line,bytes) and len(line) == 1):
                                        decoder.received(line, self.Raw_Val_M)
                                    #################### replace part in between with a function
#                                    print(str(index1) + "Linear: " + str(target_flowrate)+ ", Time: " + str(time_array[index1]))
                                if function_type == 'ramp600':
                                    number_points = round((fheader['totalDuration'])/fheader['stepDuration'])
                                    flow_array = np.linspace(fheader['startValue'],fheader['endValue'],number_points+1)
                                    time_array = np.linspace(0, fheader['totalDuration'], number_points+1)
         
                        if (time.time()- start_time2) > test_duration:
                            New_Test = True       
          
                            # Add exception handeling for unrecognized functions    

            
            
#%%   (5) Begin Analysis portion
#%%                            
