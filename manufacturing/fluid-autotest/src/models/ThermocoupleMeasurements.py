class ThermocoupleMeasurements:# $PFLDINF,2,3571091.000000,0.000000,11074*FF
    def __init__(self,name):
        self.name = name
        self.Test_time = []
        self.Temp = []
        self.Water_Temp = []
    def add_Test_time_temp(self,Test_time):
        self.Test_time.append(Test_time)
    def add_Temp(self,Temp):
        self.Temp.append(Temp)
    def add_Water_Temp(self,Water_Temp):
        self.Water_Temp.append(Water_Temp)