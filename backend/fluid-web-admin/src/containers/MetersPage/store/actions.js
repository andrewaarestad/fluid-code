import {FETCH_METERS_SUCCESS, FETCH_METERS_FAILURE, FETCH_METERS, SET_SORTED_METERS} from "./constants";

import { request, requestConfig } from 'utils/request';
import { PATHS } from 'utils/paths';

const fetchMeters = () => ({
    type: FETCH_METERS
});

const fetchMetersSuccess = (data) => ({
    type: FETCH_METERS_SUCCESS,
    data
});

const fetchMetersFailure = (error) => ({
    type: FETCH_METERS_FAILURE,
    error
});

export const setSortedMeters = (data) => ({
    type: SET_SORTED_METERS,
    data
});

export const getMeters = () => (dispatch, getStore) => {
    console.log('fetching meters');

    dispatch(fetchMeters());

    return request(PATHS.meters.get(), requestConfig('GET', null, getStore().auth.token))
    .then((response) => {
        let sortedMeters = response.data;
        dispatch(fetchMetersSuccess(sortedMeters));
        return response;
    })
    .catch((error) => {
        console.log('error', error);
        error.friendlyMessage = 'There was an error getting users. Please try again.';
        dispatch(fetchMetersFailure(error));
        return error;
    });
};
