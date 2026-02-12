import {
    FETCH_USERS, FETCH_USERS_SUCCESS, FETCH_USERS_FAILURE,
    EMPTY_USERS, SET_USERS, SET_SORTED_USERS
} from './constants';

import { request, requestConfig } from 'utils/request';
import { PATHS } from 'utils/paths';

export const emptyUsers = () => ({
    type: EMPTY_USERS
});

const fetchUsers = () => ({
    type: FETCH_USERS
});

const fetchUsersSuccess = (data) => ({
    type: FETCH_USERS_SUCCESS,
    data
});

const fetchUsersFailure = (error) => ({
    type: FETCH_USERS_FAILURE,
    error
});

export const setUsers = (data) => ({
    type: SET_USERS,
    data
});

export const setSortedUsers = (data) => ({
    type: SET_SORTED_USERS,
    data
});


/**
 *  ASYNC ACTIONS
 */
export const getUsers = () => (dispatch, getStore) => {
    console.log('GET-ing users');

    dispatch(fetchUsers());

    return request(PATHS.users.get(), requestConfig('GET', null, getStore().auth.token))
        .then((response) => {
            let sortedUsers = sortUsersByLastName(response.data);
            dispatch(fetchUsersSuccess(sortedUsers));
            return response;
        })
        .catch((error) => {
            console.log('error', error);
            error.friendlyMessage = 'There was an error getting users. Please try again.';
            dispatch(fetchUsersFailure(error));
            return error;
        });
};


/**
 *  NOT AN ACTION, BUT A SUPPORT
 */
const sortUsersByLastName = (users) => {
    return users.sort((a, b) => {
        a.lastName = a.lastName || '';
        b.lastName = b.lastName || '';
        if (a.lastName.toLowerCase() > b.lastName.toLowerCase()) {
            return 1;
        }
        if (a.lastName.toLowerCase() < b.lastName.toLowerCase()) {
            return -1;
        }
        // a must be equal to b
        return 0;
    });
};
