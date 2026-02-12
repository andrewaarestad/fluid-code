import './UsersPage.scss';

import React from 'react';
import { connect } from 'react-redux';
import classNames from 'classnames';

import { getUsers, setSortedUsers } from 'containers/UsersPage/store/actions';

import A from 'components/A';
import PageContent from 'components/PageContent';
import LoadingCircle from 'components/LoadingCircle';


class UsersPage extends React.Component {
    constructor() {
        super();

        this.columns = [
            {
                text: 'Name',
                obj: 'user',
                name: 'displayName'
            }, {
                text: 'Email',
                obj: 'user',
                name: 'email'
            }, {
                text: 'Meter ID',
                obj: 'user',
                name: 'meterId'
            }, {
                text: 'Particle ID',
                obj: 'user',
                name: 'particleId',
            } , {
                text: 'Online',
                obj: 'user',
                name: 'online',
            }
        ];

        this.state = {
            sortByName: 'lastName',
            sortByObj: 'user',
            sortDirection: 'asc'
        }
    }

    componentWillMount() {
        document.body.classList.add('users-page');

        this.props.getUsers();
    }

    componentWillUnmount() {
        document.body.classList.remove('users-page');
    }

    _sortTable(obj, name) {
        let { sortByName, sortByObj, sortDirection } = this.state;

        if (sortByName === name) {
            if (sortDirection === 'asc') {
                sortDirection = 'desc';
            } else {
                sortDirection = 'asc';
            }
        } else {
            sortDirection = 'asc';
            sortByName = name;
            sortByObj = obj;
        }

        let sortedUsers = this._sortTableBy(this.props.users.users, sortByObj, sortByName, sortDirection);
        this.props.setSortedUsers(sortedUsers);
        this.setState({sortByName, sortByObj, sortDirection});
    }

    _sortTableBy(items, sortByObj, sortByName, sortDirection) {
        if(sortDirection === 'asc') {
            return items.sort((a, b) => {
                let itemA = a[sortByObj][sortByName] || '';
                let itemB = b[sortByObj][sortByName] || '';
                if(typeof itemA === 'string') {
                    itemA = itemA.toLowerCase();
                    itemB = itemB.toLowerCase();
                }

                if (itemA > itemB) {
                    return 1;
                }
                if (itemA < itemB) {
                    return -1;
                }
                // a must be equal to b
                return 0;
            });
        } else {
            return items.sort((a, b) => {
                let itemA = a[sortByObj][sortByName] || '';
                let itemB = b[sortByObj][sortByName] || '';
                if(typeof itemA === 'string') {
                    itemA = itemA.toLowerCase();
                    itemB = itemB.toLowerCase();
                }

                if (itemA < itemB) {
                    return 1;
                }
                if (itemA > itemB) {
                    return -1;
                }
                // a must be equal to b
                return 0;
            });
        }
    }

    meterTableRow = (user, meter, index) => {
        if (index === 0) {
            return (
                <tr key={meter.id}>
                    <td>{user.displayName ? user.displayName : '--'}</td>
                    <td><A to={`/users/${user.id}`}>{user.email}</A></td>
                    <td>{meter.id}</td>
                    <td><A to={`/meters/${meter.id}`}>{meter.particleId}</A></td>
                    <td></td>
                </tr>
            )
        }
        return (
            <tr key={meter.id}>
                <td></td>
                <td></td>
                <td>{meter.id}</td>
                <td><A to={`/meters/${meter.id}`}>{meter.particleId}</A></td>
                <td></td>
            </tr>
        )
    }

    noMeterTableRow = (user) => {
        return (
            <tr key={user.id}>
                <td>{user.displayName ? user.displayName : '--'}</td>
                <td><A to={`/users/${user.id}`}>{user.email}</A></td>
                <td>--</td>
                <td>--</td>
                <td>--</td>
            </tr>
        )
    }

    render() {
        return (
            <PageContent>
                {this.props.users.isFetching === true ? (
                    <LoadingCircle />
                ) : (
                    <div className="users-table--wrapper">
                        <table className="users-table">
                            <thead>
                                <tr>
                                    {this.columns.map((col, index) => {
                                        return (
                                            <th className={classNames('users-table__heading', {
                                                    'sort-by--asc': this.state.sortByName === col.name && this.state.sortDirection === 'asc',
                                                    'sort-by--desc': this.state.sortByName === col.name && this.state.sortDirection === 'desc',
                                                })}
                                                key={index}
                                                onClick={this._sortTable.bind(this, col.obj, col.name)}>
                                                {col.text}
                                            </th>
                                        )
                                    })}
                                </tr>
                            </thead>
                            <tbody>
                            {this.props.users.sortedUsers.map((user) => {
                                if(user != null) {
                                    const rows = (user.meters.length>0) ?
                                        user.meters.map((meter, index) => {
                                            return this.meterTableRow(user, meter, index)
                                        }) :
                                        this.noMeterTableRow(user)
                                    return rows;
                                } else {
                                    return null;
                                }
                            })}
                            </tbody>
                        </table>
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

export default connect(mapStateToProps, mapDispatchToProps)(UsersPage);
