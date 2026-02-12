import React from 'react';
import { Redirect, Route } from 'react-router';

import App              from 'containers/App';
import DownloadPage     from 'containers/DownloadPage';
import LoginPage        from 'containers/Auth/LoginPage';
import LogoutPage       from 'containers/Auth/LogoutPage';
import SystemPage       from 'containers/SystemPage';
import UsersPage        from 'containers/UsersPage';
import UserPage         from 'containers/UserPage';
import MetersPage       from 'containers/MetersPage';
import MeterPage        from 'containers/MeterPage';
import { LOCALSTORAGE } from 'utils/constants';

const requireAuth = (nextState, replace) => {
    // return true;
    if(localStorage.getItem(LOCALSTORAGE.ID_TOKEN) == null) {
        console.log('Auth required');
        replace({pathname: '/login'})
    }
};

const Routes = (
    <Route path="/"                                         component={App} >
        <Route                  path="download"             component={DownloadPage} />
        <Route                  path="login"                component={LoginPage} />
        <Route                  path="logout"               component={LogoutPage} />
        <Route                  path="system"               component={SystemPage} onEnter={requireAuth}/>
        <Route                  path="users"                component={UsersPage} />
        <Route                  path="users/:userId"        component={UserPage}/>
        <Route                  path="meters"               component={MetersPage} />
        <Route                  path="meters/:meterId"      component={MeterPage}/>
        <Redirect from="*" to="/download" />
    </Route>
);

export default Routes;
