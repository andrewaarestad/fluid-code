import {
    FETCH_METER, SET_METER, EMPTY_METER, FETCH_METER_SUCCESS, FETCH_METER_FAILURE,
    FETCH_METER_USAGE, FETCH_METER_USAGE_SUCCESS, FETCH_METER_USAGE_FAILURE, FETCH_RAW_USAGE,
    FETCH_RAW_USAGE_SUCCESS, FETCH_RAW_USAGE_FAILURE
} from './constants';

const initialState = {
    meter: null,
    isFetching: true,
    error: {}
};

function metersReducer(state = initialState, action) {
    switch(action.type) {
        case EMPTY_METER:
            return initialState;
        case FETCH_METER:
            return Object.assign({}, state, {
                isFetching: true,
                error: {}
            });
        case FETCH_METER_SUCCESS:
            return Object.assign({}, state, {
                isFetching: false,
                meter: action.data
            });
        case FETCH_METER_FAILURE:
            return Object.assign({}, state, {
                isFetching: false,
                error: action.error
            });
        case FETCH_METER_USAGE:
            return Object.assign({}, state, {
                fetchingUsage: true
            });
        case FETCH_METER_USAGE_SUCCESS:
            return Object.assign({}, state, {
                fetchingUsage: false,
                meterUsage: action.data
            });
        case FETCH_METER_USAGE_FAILURE:
            return Object.assign({}, state, {
                fetchingUsage: false,
                error: action.error
            });
        case FETCH_RAW_USAGE:
            return Object.assign({}, state, {
                fetchingRaw: true
            });
        case FETCH_RAW_USAGE_SUCCESS:
            return Object.assign({}, state, {
                fetchingRaw: false,
                rawUsage: action.data
            });
        case FETCH_RAW_USAGE_FAILURE:
            return Object.assign({}, state, {
                fetchingRaw: false,
                error: action.error
            });
        case SET_METER:
            return Object.assign({}, state, {
                meter: action.data
            });
        default:
            return state;
    }
}

export default metersReducer;
