import './MetersPage.scss';

import React from 'react';
import { connect } from 'react-redux';
import classNames from 'classnames';

// import { formatDollarAmount } from 'utils/data';

import { getMeters, setSortedMeters } from './store/actions';

import A from 'components/A';
import PageContent from 'components/PageContent';
import LoadingCircle from 'components/LoadingCircle';


class MetersPage extends React.Component {
    constructor() {
        super();

        this.columns = [
            {
                text: 'Name',
                obj: 'user',
                name: 'name'
            }, {
                text: 'Particle ID',
                obj: 'user',
                name: 'particleId'
            }
        ];

        this.state = {
            sortByName: 'lastName',
            sortByObj: 'user',
            sortDirection: 'asc'
        }
    }

    componentWillMount() {
        document.body.classList.add('meters-page');

        this.props.getMeters();
    }

    componentWillUnmount() {
        document.body.classList.remove('meters-page');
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

        let sortedMeters = this._sortTableBy(this.props.meters, sortByObj, sortByName, sortDirection);
        this.props.setSortedMeters(sortedMeters);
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

    render() {
        return (
            <PageContent>
                {this.props.meters.isFetching === true ? (
                    <LoadingCircle />
                ) : (
                    <div className="meters-table--wrapper">
                        <table className="meters-table">
                            <thead>
                                <tr>
                                    {this.columns.map((col, index) => {
                                        return (
                                            <th className={classNames('meters-table__heading', {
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
                            {this.props.meters.meters.map(meter => {
                                if(meter) {
                                    return (
                                        <tr key={meter.id}>
                                            {this.columns.map((col, index) => {
                                                if(col.name === 'particleId') {
                                                    return (
                                                        <td key={index}>
                                                            <A to={`/meters/${meter.id}`}>{meter[col.name]}</A>
                                                        </td>
                                                    );
                                                } else {
                                                    return (
                                                        <td key={index}>
                                                            {meter[col.name] || '--'}
                                                        </td>
                                                    );
                                                }
                                            })}
                                        </tr>
                                    );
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
        meters: state.meters
    }
};

const mapDispatchToProps = (dispatch) => {
    return {
        getMeters: () => dispatch(getMeters()),
        setSortedMeters: (metersArray) => dispatch(setSortedMeters(metersArray))
    }
};

export default connect(mapStateToProps, mapDispatchToProps)(MetersPage);
