import './App.scss';

import React from 'react';
import { connect } from 'react-redux';
import { routerActions } from 'react-router-redux';

import { getMyProfile, setToken } from 'containers/Auth/store/actions';

import { isAuthPage } from 'utils/utils';
import { LOCALSTORAGE } from 'utils/constants';
import LoadingCircle from 'components/LoadingCircle';
import NavDrawer from 'components/NavDrawer';

class App extends React.Component {

    componentWillMount() {
        let token = localStorage.getItem(LOCALSTORAGE.ID_TOKEN);

        if(token != null && this.props.routing.locationBeforeTransitions.pathname !== '/logout') {
            this.props.setToken(token);
            this.props.getMyProfile(token)
                .then((res) => {
                    if(res.code === 200) {
                        if(['/', '/login'].indexOf(this.props.routing.locationBeforeTransitions.pathname) !== -1) {
                            this.props.changeLocation('/meters');
                        }
                    } else {
                        this.props.changeLocation('/logout');
                    }
                })
        } else {
            this.props.changeLocation('/login');
        }
    }

    render() {
        let thisIsAnAuthPage = isAuthPage(this.props.routing.locationBeforeTransitions.pathname);
        if(this.props.auth.isFetching === true) {
            return (
                <div className="wrapper">
                    {thisIsAnAuthPage === false ?
                    <NavDrawer>
                        <LoadingCircle className="c-loading-circle--profile" />
                    </NavDrawer> : null}
                </div>
            )
        } else {
            return (
                <div className="wrapper" height='100%'>
                    {thisIsAnAuthPage === false ?
                    <NavDrawer>
                        {this.props.children}
                    </NavDrawer> : this.props.children}
                </div>
            )
        }
    }
}

const mapStateToProps = (state) => {
    return {
        auth: state.auth,
        routing: state.routing
    }
};

const mapDispatchToProps = (dispatch) => {
    return {
        changeLocation: (path) => dispatch(routerActions.push(path)),
        getMyProfile: (token) => dispatch(getMyProfile(token)),
        setToken: (token) => dispatch(setToken(token))
    }
};

export default connect(mapStateToProps, mapDispatchToProps)(App);
