import {
    EMPTY_METER, FETCH_METER, FETCH_METER_SUCCESS, FETCH_METER_FAILURE, FETCH_METER_USAGE,
    FETCH_METER_USAGE_SUCCESS, FETCH_METER_USAGE_FAILURE, FETCH_RAW_USAGE,
    FETCH_RAW_USAGE_SUCCESS, FETCH_RAW_USAGE_FAILURE, SET_METER
} from './constants';

import { request, requestConfig } from 'utils/request';
import { requestRaw } from 'utils/requestRaw';
import { PATHS } from 'utils/paths';

export const emptyMeter = () => ({
    type: EMPTY_METER
});

const fetchMeter = () => ({
    type: FETCH_METER
});

const fetchMeterSuccess = (data) => ({
    type: FETCH_METER_SUCCESS,
    data
});

const fetchMeterFailure = (error) => ({
    type: FETCH_METER_FAILURE,
    error
});

const fetchMeterUsage = () => ({
    type: FETCH_METER_USAGE
});

const fetchMeterUsageSuccess = (data) => ({
    type: FETCH_METER_USAGE_SUCCESS,
    data
});

const fetchMeterUsageFailure = (error) => ({
    type: FETCH_METER_USAGE_FAILURE,
    error
});

const fetchRawUsage = () => ({
    type: FETCH_RAW_USAGE
});

const fetchRawUsageSuccess = (data) => ({
    type: FETCH_RAW_USAGE_SUCCESS,
    data
});

const fetchRawUsageFailure = (error) => ({
    type: FETCH_RAW_USAGE_FAILURE,
    error
});

function processRawData (data) {
    const array = data.split("\n");
    array.shift();
    const resultArray = [];
    array.forEach(element => {
        element = element.replace(/"/g,'');
        resultArray.push(element);
    });
    return resultArray;
};

export const setMeter = (data) => ({
    type: SET_METER,
    data
});


/**
 *  ASYNC ACTIONS
 */
export const getMeter = (meterId) => (dispatch, getStore) => {
    dispatch(fetchMeter());

    return request(PATHS.meter.get(meterId), requestConfig('GET', null, getStore().auth.token))
    .then((response) => {
        dispatch(fetchMeterSuccess(response.data));
        return response.data;
    })
    .catch((error) => {
        console.log('error', error);
        error.friendlyMessage = 'There was an error getting the meter. Please try again.';
        dispatch(fetchMeterFailure(error));
        return error;
    });
};

export const getMeterUsage = (meterId, zoomLevel, startDate) => (dispatch, getStore) => {
    dispatch(fetchMeterUsage());

    return request(PATHS.data.get(meterId, zoomLevel, startDate), requestConfig('GET', null, getStore().auth.token))
    .then((response) => {
        // console.log('Got Usage', response.data);
        dispatch(fetchMeterUsageSuccess(response.data));
        return response;
    })
    .catch((error) => {
        console.log('error', error);
        error.friendlyMessage = 'There was an error getting the meter data. Please try again.';
        dispatch(fetchMeterUsageFailure(error));
        return error;
    });
};

export const getRawUsage = (particleId, minutes) => (dispatch, getStore) => {
    // console.log('Getting Raw Data', particleId);
    dispatch(fetchRawUsage());

    return requestRaw(PATHS.raw.get(particleId, minutes), requestConfig('GET', null, getStore().auth.token))
    .then(response => {
        response.text()
        .then(textData => {
            const data = processRawData(textData);
            dispatch(fetchRawUsageSuccess(data));
            return data;
        });
    })
    .catch(error => {
        console.log('ERROR', error);
        error.friendlyMessage = 'There was an error getting the raw data. Please try again.';
        dispatch(fetchRawUsageFailure(error));
        return error;
    });
};

