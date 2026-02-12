import time
import numpy as np

def find_nearest(array, value):
    array = np.asarray(array)
    idx = (abs(array-value)).argmin()
    if value < array[idx]: ## correction term that makes sure that index only goes to passed values
        idx = idx - 1
    return idx


def current_milli_time():
    return int(round(time.time() * 1000))