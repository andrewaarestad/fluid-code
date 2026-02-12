import numpy as np
import datetime, dill, json
import matplotlib.pyplot as plt
from mpl_toolkits.axes_grid1 import host_subplot
import mpl_toolkits.axisartist as AA

from src.models.SerialLogger_Classes import Paired_Measurements


class FluidAnalysis:

    def __init__(self):
        print("FluidAnalysis.__init__")

    def analyzeTestResult(self):
        # Transform all objects to numpy array for easier analysis
        aRef_flow_rate = np.array(self.Reference_M.flow_rate)
        aRef_accum = np.array(self.Reference_M.accum)
        aRef_time = np.array(self.Reference_M.python_timestamp)
        for p in range(len(self.Fluid_M)):
            aTest_time = np.hstack(np.array(self.Fluid_M[p].python_timestamp))
            aTest_flow_rate = np.hstack(np.array(self.Fluid_M[p].output_flow_rate))
            aTest_sigstr = np.hstack(np.array(self.Fluid_M[p].raw_flow_rate))

        aThermo_temp = np.array(self.Thermo.Temp)
        aThermo_time = np.array(self.Thermo.Test_time)

        Ave_error = np.mean(aRef_flow_rate) - np.mean(aTest_flow_rate)
        Test_stdev = np.std(aTest_flow_rate)

        arrayfilename = datetime.datetime.now().strftime("%Y-%m-%d") + "_" + str(
            np.mean(aRef_flow_rate)) + "_METER_TEST"
        fig_width = 10  # figsize(width,height). Need it to render in 1024 pi width
        fig_height = 8

        # %% Plot 1: Time series plot
        print(aRef_flow_rate.shape)
        print(aTest_time.shape)
        print(aTest_flow_rate.shape)

        plt.figure(figsize=(fig_width, fig_height))
        if (len(self.Fluid_M) > 1):
            for it in range(len(self.Fluid_M)):
                plt.plot(aRef_time, aRef_flow_rate)
                plt.plot(aTest_time[:, it], aTest_flow_rate[:, it])

        else:
            plt.plot(aRef_time, aRef_flow_rate)
            plt.plot(aTest_time, aTest_flow_rate)
            ## Add Signal Strength metric
        #            plt.plot(aTest_time[:,it], aTest_sigstr[:,it])
        plt.xlabel('Time (s)')
        plt.ylabel('Flow Rate (gal/min)')
        plt.ylim(ymin=0)
        plt.title('Average Error: ' + str(Ave_error) + 'gal/min  Std Dev: ' + str(Test_stdev) + ' gal/min')
        plt.savefig(self.outputFilePath + 'Plot1' + arrayfilename + '.png')

        # %% Plot 2: Water meter error
        Measured_Pair = Paired_Measurements('PM')

        if (len(self.Fluid_M) > 1):
            Measured_Pair = list()
            for i in range(self.Num_Test_Meters):
                strF = 'Measured_Pair_' + str(i)
                Measured_Pair.append(Paired_Measurements(strF))
                for k in range(len(aTest_time[:, i])):
                    idx = (np.abs(aTest_time[k, i] - aRef_time)).argmin()
                    Measured_Pair[i].add_Ref_time(aRef_time[idx])
                    Measured_Pair[i].add_Test_time(aTest_time[idx, i])
                    Measured_Pair[i].add_Ref_FR(aRef_flow_rate[idx])
                    Measured_Pair[i].add_Test_FR(aTest_flow_rate[idx, i])
                    plt.plot(aTest_time[idx, it], aTest_flow_rate[idx, i])

        else:
            for k in range(len(aTest_time)):
                idx = (np.abs(aTest_time[k] - aRef_time)).argmin()
                Measured_Pair.add_Ref_time(aRef_time[idx])
                Measured_Pair.add_Test_time(aTest_time[k])
                Measured_Pair.add_Ref_FR(aRef_flow_rate[idx])
                Measured_Pair.add_Test_FR(aTest_flow_rate[k])
        # %% (6) Save all of the recorded data/classes to file using the dill module
        # %%
        with open(self.outputFilePath + 'Measurements.pkl', 'wb') as f:
            dill.dump(self.Reference_M, f)
            dill.dump(self.Fluid_M, f)
            dill.dump(self.Thermo, f)
            dill.dump(Measured_Pair, f)
            dill.dump(self.Raw_Val_M, f)

        if (len(self.Fluid_M) > 1):
            for mk in range(len(self.Fluid_M)):
                plt.figure(figsize=(fig_width, fig_height))
                plt.plot(aTest_time, np.array(Measured_Pair[mk].Test_FR) - np.array(Measured_Pair[mk].Ref_FR))
                #                plt.plot(aTest_time, aTest_sigstr)
                plt.xlabel('Time (s)')
                plt.ylabel('Flow Rate (gal/min)')
                plt.ylim(ymin=0)
                plt.title('Error Plot')
                plt.savefig(self.outputFilePath + 'Plot2' + arrayfilename + '.png')
        else:
            plt.figure(figsize=(fig_width, fig_height))
            plt.plot(aTest_time, np.array(Measured_Pair.Test_FR) - np.array(Measured_Pair.Ref_FR))
            plt.plot(aTest_time, aTest_sigstr)
            plt.xlabel('Time (s)')
            plt.ylabel('Flow Rate (gal/min)')
            plt.ylim(ymin=0)
            plt.title('Error Plot')
            plt.savefig(self.outputFilePath + 'Plot2' + arrayfilename + '.png')

        # %% Plot 3: Moving Average between the last 10 fluid measurements
        if (len(self.Fluid_M) == 1):
            Test_Flow_Rate_MA = np.convolve(aTest_flow_rate, np.ones(10) / 10, 'valid')
            plt.figure(figsize=(fig_width, fig_height))
            # add conditionalls for mutltiple meters
            plt.plot(Test_Flow_Rate_MA)
            plt.ylabel('Flow Rate (gal/min)')
            plt.ylim(ymin=0)
            plt.title('Moving Average: 10 flow rate readings')
            plt.savefig(self.outputFilePath + 'Plot3' + arrayfilename + '.png')
        #        else:

        # %% Plot 4: Store most recent test and reference readings as a pair in a data structure, plot
        if (len(self.Fluid_M) == 1):
            plt.figure(figsize=(fig_width, fig_height))
            plt.plot(aTest_time, np.array(Measured_Pair.Ref_FR))
            plt.plot(aTest_time, np.array(Measured_Pair.Test_FR))
            plt.xlabel('Time (s)')
            plt.ylabel('Flow Rate (gal/min)')
            plt.ylim(ymin=0)
            plt.title('Plots of measured pairs')
            plt.savefig(self.outputFilePath + 'Plot4' + arrayfilename + '.png')

        # %% Plot 5: Plot Flow rate and noise at the same time
        if (len(self.Fluid_M) == 1):
            host = host_subplot(111, axes_class=AA.Axes)
            plt.subplots_adjust(right=0.75)
            par2 = host.twinx()
            offset = 60
            new_fixed_axis = par2.get_grid_helper().new_fixed_axis
            par2.axis["right"] = new_fixed_axis(loc="right", axes=par2, offset=(offset, 0))
            par2.axis["right"].toggle(all=True)
            #### Change this #####################################################
            host.set_xlim(0, np.max(aTest_time))
            host.set_ylim(0, np.max(aTest_flow_rate))
            host.set_xlabel("Time")
            host.set_ylabel("Flow Rate")
            par2.set_ylabel("Signal Strength")
            p1, = host.plot(aTest_time, aTest_flow_rate, label="Flow Rate")
            p3, = par2.plot(aTest_time, aTest_sigstr, label="Signal Strength")
            par2.set_ylim(0, np.max(aTest_sigstr))
            host.legend()
            host.axis["left"].label.set_color(p1.get_color())
            par2.axis["right"].label.set_color(p3.get_color())
            plt.draw()
            plt.show()

        # %% (7) Prints out document containing testing conditions
        ### Should add information from the test condition JSON file
        with open('./config/config.json') as json_file:
            config = json.load(json_file)
        for p in config['test_config']:
            Settings_String = 'TEST_SETTINGS: \n' \
                              + 'Computer: ' + p['computer'] + '\n' \
                              + 'Reference Port: ' + p['Reference_Port'] + '\n' \
                              + 'Number of Test Meters: ' + p['Number_of_Test_Meters'] + '\n' \
                              + 'Test Port: ' + p['Test_Port_1'] + '\n' \
                              + 'Temperature Port:' + p['Temperature_Port'] + '\n' \
                              + 'Test Length:' + p['Test_Length'] + '\n' \
                              + 'Number of Test Meters:' + p['Number_of_Test_Meters']
        Settings_String = Settings_String + '\n' + \
                          'Flow Rate: ' + str(np.mean(aRef_flow_rate)) + '\n' + \
                          'Average Test Flow Rate: ' + str(np.mean(aTest_flow_rate)) + '\n' + \
                          'Std. Dev of Flow Rate: ' + str(np.std(aTest_flow_rate))

        TestDescription = 'TestDescription.txt'
        datafile = open(self.outputFilePath + TestDescription, 'w')
        datafile.write(Settings_String)
        datafile.close()

        print(np.mean(aRef_flow_rate))
        print(np.mean(aTest_flow_rate))
        print(np.std(aRef_flow_rate))
        print(np.std(aTest_flow_rate))