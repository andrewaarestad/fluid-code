import numpy as np
import matplotlib.pyplot as plt
# import mpl_toolkits.axisartist as AA
# from mpl_toolkits.axes_grid1 import host_subplot


fig_width = 10  # figsize(width,height). Need it to render in 1024 pi width
fig_height = 8

class FluidMatplots:


    @staticmethod
    def plot_timeseries(outputDirectory, title, blancettDataBuffer, p1DataBuffer):

        blancettTimestamps = np.array(list(map(lambda x: x.created_at, blancettDataBuffer.data))).astype(np.float)
        blancettFlowRates = np.array(list(map(lambda x: x.flowRate, blancettDataBuffer.data))).astype(np.float)

        p1Timestamps = np.array(list(map(lambda x: x.created_at, p1DataBuffer.dataSentences))).astype(np.float)
        p1FlowRates = np.array(list(map(lambda x: x.rawFlowRate, p1DataBuffer.dataSentences))).astype(np.float)
        p1SignalStrengths = np.array(list(map(lambda x: x.signalStrength, p1DataBuffer.dataSentences))).astype(np.float)

        Test_stdev = np.std(p1FlowRates)

        fig, ax1 = plt.subplots()
        ax2 = ax1.twinx()


        ax1.plot(blancettTimestamps, blancettFlowRates)
        ax1.plot(p1Timestamps, p1FlowRates)
        ax2.plot(p1Timestamps, p1SignalStrengths)

        # host = host_subplot(111, axes_class=AA.Axes)
        # plt.subplots_adjust(right=0.75)
        # par1 = host.twinx()

        # ax1.ylim(ymin=0)
        # ax2.ylim(ymin=0)

        # ax1.set_xlim(0, 2)
        ax1.set_ylim(0,15)
        ax2.set_ylim(0,100000)

        ax1.set_xlabel("Time (s)")
        ax1.set_ylabel("Flow Rate (gal/min)")
        ax2.set_ylabel("Signal Strength")

        # host.legend()

        # plt.figure(figsize=(fig_width, fig_height))

        # host.plot(blancettTimestamps, blancettFlowRates)
        # host.plot(p1Timestamps, p1FlowRates)
        # par1.plot(p1Timestamps, p1SignalStrengths)


            ## Add Signal Strength metric
        #            plt.plot(aTest_time[:,it], aTest_sigstr[:,it])
        # plt.xlabel('Time (s)')
        # plt.ylabel('')
        # host.title('Test {} time series\nStd Dev: {} gal/min'.format(title, Test_stdev))

        plt.savefig(outputDirectory + '/timeseries.png')

    @staticmethod
    def plot_accuracy(outputDirectory, title, blancettDataBuffer, p1DataBuffer):

        blancettTimestamps = np.array(list(map(lambda x: x.created_at, blancettDataBuffer.data))).astype(np.float)
        blancettFlowRates = np.array(list(map(lambda x: x.flowRate, blancettDataBuffer.data))).astype(np.float)

        p1Timestamps = np.array(list(map(lambda x: x.created_at, p1DataBuffer.dataSentences))).astype(np.float)
        p1FlowRates = np.array(list(map(lambda x: x.rawFlowRate, p1DataBuffer.dataSentences))).astype(np.float)

        # MATCH each p1 flow rate with the most recent blancett rate
        referenceFlowRates = []
        for rateIdx in range(len(p1FlowRates)):
            p1Timestamp = p1Timestamps[rateIdx]
            # print("Matching p1 timestamp: {} -> {}".format(p1Timestamp, p1FlowRates[rateIdx]))

            blancettIndex = 0
            for blancettTimestampIndex in range(len(blancettFlowRates)):
                blancettTimestamp = blancettTimestamps[blancettTimestampIndex]
                if blancettTimestamp >= p1Timestamp:
                    # print("Matched {}, {}, {} = {}".format(blancettIndex, blancettTimestamp, p1Timestamp, p1Timestamp - blancettTimestamp))
                    break
                else:
                    blancettIndex += 1

            referenceFlowRates.append(blancettFlowRates[blancettIndex])

        print("Lengths: {}, {}".format(len(blancettFlowRates), len(referenceFlowRates)))

        plt.figure(figsize=(fig_width, fig_height))
        plt.plot(blancettFlowRates, blancettFlowRates)
        plt.scatter(referenceFlowRates, p1FlowRates)

        plt.xlabel('Time (s)')
        plt.ylabel('Flow Rate (gal/min)')
        plt.ylim(ymin=0)
        plt.title('Test {} accuracy\nStd Dev: {} gal/min'.format(title, np.std(p1FlowRates)))

        plt.savefig(outputDirectory + '/accuracy.png')