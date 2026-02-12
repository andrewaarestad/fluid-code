import './MeterPage.scss';

import { connect } from 'react-redux';
import React from 'react';
import Grid from '@material-ui/core/Grid';

import { getMeter, getMeterUsage, getRawUsage } from './store/actions';
import PageContent from 'components/PageContent';
import LoadingCircle from 'components/LoadingCircle';
import MeterGoals from './meterGoals';
import MeterAlerts from './meterAlerts';
import MeterShares from './meterShares';
import MeterEvents from './meterEvents';
import MeterUsage from './meterUsageChart';

class MeterPage extends React.Component {
constructor(props) {
    super(props);

    const today = new Date();
    this.state = {
        selectedRange: {},
        monthly: {
            zoom: 'month',
            displayStartDate: Date.UTC(today.getFullYear() - 1, today.getMonth(), today.getDate()),
            dataStartDate: Date.UTC(today.getFullYear() - 1, today.getMonth(), today.getDate()),
        },
        weekly: {
            zoom: 'week',
            displayStartDate: Date.UTC(today.getFullYear(), today.getMonth() - 1, today.getDate()),
            dataStartDate: Date.UTC(today.getFullYear(), today.getMonth() - 4, today.getDate()),
        },
        daily: {
            zoom: 'day',
            displayStartDate: Date.UTC(today.getFullYear(), today.getMonth(), today.getDate() - 7),
            dataStartDate: Date.UTC(today.getFullYear(), today.getMonth(), today.getDate() - 28),
        },
        hourly: {
            zoom: 'hour',
            displayStartDate: Date.UTC(today.getFullYear(), today.getMonth(), today.getDate() - 1),
            dataStartDate: Date.UTC(today.getFullYear(),today.getMonth(), today.getDate() - 4),
        },
        raw: {
            zoom: 'raw',
            displayStartDate: Date.UTC(today.getFullYear(), today.getMonth(), today.getDate(), today.getHours() - 6),
            dataStartDate: Date.UTC(today.getFullYear(),today.getMonth(), today.getDate(), today.getHours() - 24),
            minutes: 1400
        },
    };
}

    componentWillMount() {
        document.body.classList.add('meter-page');
        this.setState({ selectedRange: this.state.monthly });
        this.props.getMeter(this.props.params.meterId);
        this.props.getMeterUsage(this.props.params.meterId, this.state.monthly.zoom, this.state.monthly.dataStartDate);
    }

    componentWillUnmount() {
        document.body.classList.remove('meter-page');
    }

    updateRange = (newRange) => {
        this.setState({ selectedRange: newRange });
        if (newRange.zoom === 'raw') {
            this.props.getRawUsage(this.props.meter.meter.particleId, newRange.minutes);
        } else {
            this.props.getMeterUsage(this.props.params.meterId, newRange.zoom, newRange.dataStartDate);
        }
    }

    render() {
        const { meter, isFetching, meterUsage, fetchingUsage, rawUsage } = this.props.meter;
        return (
            <PageContent>
                {isFetching === true ? (
                    <LoadingCircle />
                ) : (
                    <div id="user-page-content">
                        <Grid container spacing={24}>
                        <Grid item xs={12}>
                            {fetchingUsage === true ? (<LoadingCircle />) :
                            (<MeterUsage
                                zoom={this.state}
                                meterId={this.props.params.meterId}
                                particleId={meter.particleId}
                                usageData={meterUsage}
                                rawData={rawUsage}
                                updateRange={this.updateRange}
                                token={this.props.auth.token}
                                fetchingUsage={fetchingUsage}>
                            </MeterUsage>)}
                        </Grid>
                        <Grid item xs={6}>
                            <MeterEvents></MeterEvents>
                        </Grid>
                        <Grid item xs={6}>
                            <MeterGoals goalData={meter.goals}></MeterGoals>
                        </Grid>
                        <Grid item xs={6}>
                            <MeterAlerts alertData={meter.alerts}></MeterAlerts>
                        </Grid>
                        <Grid item xs={6}>
                            <MeterShares shareData={meter.meterShares}></MeterShares>
                        </Grid>
                    </Grid>

                    </div>
                )}
            </PageContent>
        )
    }
}

const mapStateToProps = (state) => {
    return {
        auth: state.auth,
        meter: state.meter,
        meterUsage: state.meterUsage,
        fetchingUsage: state.fetchingUsage,
        rawUsage: state.rawUsage,
        fetchingRaw: state.fetchingRaw
    }
};

const mapDispatchToProps = (dispatch) => {
    return {
        getMeter: (meterId) => dispatch(getMeter(meterId)),
        getMeterUsage: (meterId, zoom, start) => {
            if (!this.fetchingUsage) {
                dispatch(getMeterUsage(meterId, zoom, start))
            }
        },
        getRawUsage: (particleId, minutes) => dispatch(getRawUsage(particleId, minutes))
    }
};

export default connect(mapStateToProps, mapDispatchToProps)(MeterPage);
