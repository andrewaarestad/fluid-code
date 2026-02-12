import {
    FETCH_USERS, FETCH_USERS_SUCCESS, FETCH_USERS_FAILURE,
    EMPTY_USERS, SET_USERS, SET_SORTED_USERS
} from './constants';

const initialState = {
    users: [],
    sortedUsers: [],
    isFetching: false,
    error: {}
};

function usersReducer(state = initialState, action) {
    switch(action.type) {
        case EMPTY_USERS:
            return initialState;
        case FETCH_USERS:
            return Object.assign({}, state, {
                isFetching: true,
                error: {}
            });
        case FETCH_USERS_SUCCESS:
            return Object.assign({}, state, {
                isFetching: false,
                users: action.data.map(user => {
                    user.displayName = user.firstName ? user.firstName + ' ' + user.lastName : '--';
                    return user;
                }),
                sortedUsers: action.data
            });
        case FETCH_USERS_FAILURE:
            return Object.assign({}, state, {
                isFetching: false,
                error: action.error
            });
        case SET_USERS:
            return Object.assign({}, state, {
                users: action.data
            });
        case SET_SORTED_USERS:
            return Object.assign({}, state, {
                sortedUsers: action.data
            });
        default:
            return state;
    }
}

export default usersReducer;
