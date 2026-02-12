import {
    CLEAR_CREDENTIALS, EMPTY_AUTH,
    FETCH_LOGGED_IN_USER, FETCH_LOGGED_IN_USER_SUCCESS, FETCH_LOGGED_IN_USER_FAILURE,
    FETCH_LOGIN, FETCH_LOGIN_SUCCESS, FETCH_LOGIN_SUCCESS_NOT_ADMIN, FETCH_LOGIN_FAILURE,
    SET_CREDENTIALS, SET_USER, SET_TOKEN, UPDATE_AUTH
} from './constants';

const emptyCredentials = {
    email: '',
    password: ''
};

const initialState = {
    credentials: JSON.parse(JSON.stringify(emptyCredentials)),
    user: null,
    isFetching: false,
    error: {},
    token: 'Oa81DL4JB400P3uokIwdIbv6T3JPCHVfS4lGYNy7'
};

function authReducer(state = initialState, action) {
    switch(action.type) {
        case CLEAR_CREDENTIALS:
            return Object.assign({}, state, {
                credentials: JSON.parse(JSON.stringify(emptyCredentials))
            });
        case EMPTY_AUTH:
            return initialState;
        case FETCH_LOGGED_IN_USER:
        case FETCH_LOGIN:
            return Object.assign({}, state, {
                isFetching: true,
                error: {}
            });
        case FETCH_LOGGED_IN_USER_SUCCESS:
        case FETCH_LOGIN_SUCCESS:
            return Object.assign({}, state, {
                isFetching: false,
                user: action.data,
            });
        case FETCH_LOGIN_SUCCESS_NOT_ADMIN:
            return Object.assign({}, state, {
                isFetching: false
            });
        case FETCH_LOGGED_IN_USER_FAILURE:
        case FETCH_LOGIN_FAILURE:
            return Object.assign({}, state, {
                isFetching: false,
                error: action.error
            });
        case SET_CREDENTIALS:
            return Object.assign({}, state, {
                credentials: action.data
            });
        case SET_TOKEN:
            return Object.assign({}, state, {
                token: action.data
            });
        case SET_USER:
            return Object.assign({}, state, {
                user: action.data
            });
        case UPDATE_AUTH:
            return action.data;
        default:
            return state;
    }
}

export default authReducer;
