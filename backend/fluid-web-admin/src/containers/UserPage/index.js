import './UserPage.scss';

import React from 'react';
import { connect } from 'react-redux';
import { getUsers, setSortedUsers } from 'containers/UsersPage/store/actions';

import PageContent from 'components/PageContent';
import LoadingCircle from 'components/LoadingCircle';


class UserPage extends React.Component {

    componentWillMount() {
        document.body.classList.add('user-page');
    }

    componentWillUnmount() {
        document.body.classList.remove('user-page');
    }

    render() {
        return (
            <PageContent>
                {this.props.users.isFetching === true ? (
                    <LoadingCircle />
                ) : (

                    <div id="user-page-content">

                        <p>User Page {this.props.params.userId}</p>

                        <p>User Meters</p>

                    </div>


                )}
            </PageContent>
        )
    }
}

const mapStateToProps = (state) => {
    return {
        auth: state.auth,
        users: state.users
    }
};

const mapDispatchToProps = (dispatch) => {
    return {
        getUsers: () => dispatch(getUsers()),
        setSortedUsers: (usersArray) => dispatch(setSortedUsers(usersArray))
    }
};

export default connect(mapStateToProps, mapDispatchToProps)(UserPage);
