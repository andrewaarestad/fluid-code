class PairedMeasurements:
# $PFLDINF,2,3571091.000000,0.000000,11074*FF
    def __init__(self,name):
        self.name = name
        self.Ref_time = []
        self.Ref_FR = []
        self.Test_time = []
        self.Test_FR = []
        self.Device_ID = []

    def add_Ref_time(self,Ref_time):
        self.Ref_time.append(Ref_time)
    def add_Test_time(self,Test_time):
        self.Test_time.append(Test_time)
    def add_Ref_FR(self,Ref_FR):
        self.Ref_FR.append(Ref_FR)
    def add_Test_FR(self,Test_FR):
        self.Test_FR.append(Test_FR)
    def add_Device_ID(self,Meter_Number,Device_ID):
        self.Device_ID.append(Device_ID)