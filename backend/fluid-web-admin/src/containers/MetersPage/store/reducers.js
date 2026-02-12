import {
    FETCH_METERS, SET_METERS, SET_SORTED_METERS, EMPTY_METERS, FETCH_METERS_SUCCESS, FETCH_METERS_FAILURE
} from './constants';

const initialState = {
    meters: [],
    sortedMeters: [],
    isFetching: false,
    error: {}
};

function metersReducer(state = initialState, action) {
    switch(action.type) {
        case EMPTY_METERS:
            return initialState;
        case FETCH_METERS:
            return Object.assign({}, state, {
                isFetching: true,
                error: {}
            });
        case FETCH_METERS_SUCCESS:
            return Object.assign({}, state, {
                isFetching: false,
                meters: action.data,
                sortedMeters: action.data
            });
        case FETCH_METERS_FAILURE:
            return Object.assign({}, state, {
                isFetching: false,
                error: action.error
            });
        case SET_METERS:
            return Object.assign({}, state, {
                meters: action.data
            });
        case SET_SORTED_METERS:
            return Object.assign({}, state, {
                sortedMeters: action.data
            });
        default:
            return state;
    }
}

export default metersReducer;
