import sys
sys.path.extend(['/Users/andrew/Software/fluid/code/testing/fluid-autotest'])
from src.analysis.FluidMatplots import FluidMatplots
from src.buffers.BlancettDataBuffer import BlancettDataBuffer
from src.buffers.P1DataBuffer import P1DataBuffer

from src.models.FluidSerialDataSentence import FluidSerialDataSentence
from src.models.BlancettSerialSentence import BlancettSerialSentence

import random


def testTimeseries():

    p1Data = P1DataBuffer()
    blancettData = BlancettDataBuffer()

    truth = 10
    fluidNoise = 2

    signalStrength = 60000
    fluidSignalNoise = 20

    for time in range(0,1000):

        fluidSentence = FluidSerialDataSentence.build(random.random() * fluidNoise + truth, signalStrength + random.random() * fluidSignalNoise)
        fluidSentence.created_at = time

        blancettSentence = BlancettSerialSentence("$PFLDDATA,2,1,{},1*FF".format(truth))
        blancettSentence.created_at = time

        p1Data.add(fluidSentence)
        blancettData.add(blancettSentence)


    FluidMatplots.plot_timeseries('./', 'ramp500', blancettData, p1Data)


def testAccuracy():

    p1Data = P1DataBuffer()
    blancettData = BlancettDataBuffer()

    bias = 2
    skew = 1.3

    fluidNoise = 1
    blancettNoise = 0.2

    for flowSeed in range(0, 1000):

        flow = flowSeed / 100

        fluidSentence = FluidSerialDataSentence.build(flow * skew + bias + random.random() * fluidNoise, 1)
        fluidSentence.created_at = flowSeed
        p1Data.add(fluidSentence)

        if flowSeed % 3 == 0:
            blancettSentence = BlancettSerialSentence("$PFLDDATA,2,1,{},1*FF".format(flow + random.random() * blancettNoise))
            blancettSentence.created_at = flowSeed
            blancettData.add(blancettSentence)

    print("Lengths: {}, {}".format(len(blancettData.data), len(p1Data.dataSentences)))
    FluidMatplots.plot_accuracy('./', 'ramp500', blancettData, p1Data)


testTimeseries()
testAccuracy()