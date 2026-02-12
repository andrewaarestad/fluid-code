import React from 'react';
import Card from '@material-ui/core/Card';
import CardContent from '@material-ui/core/CardContent';
import CardActions from '@material-ui/core/CardActions';
import Typography from '@material-ui/core/Typography';
import LoadingCircle from 'components/LoadingCircle';
import DownloadIcon from '@material-ui/icons/CloudDownload';
import Highcharts from 'highcharts/highstock';
import {
  HighchartsStockChart, Chart, withHighcharts, XAxis, YAxis, AreaSplineSeries, Navigator, RangeSelector, Tooltip
} from 'react-jsx-highstock';

import { PATHS } from 'utils/paths';

class MeterUsage extends React.Component{
    // comp = this;

    buttonTheme = {
        width: null,
        padding: 4
    };
    extremesEvent = {
        afterSetExtremes: function(e) {
            if (this.props && this.props.particleId) {
                this.setState({
                    downloadUrl: PATHS.download.get(this.props.particleId, this.props.token, e.min, e.max),
                    displayStartDate: e.min,
                    displayEndDate: e.max
                });
            }
        }
    };

    constructor(props) {
        super(props);
        const today = new Date();
        const todayUTC = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());

        if (this.props.zoom.selectedRange) {
            this.state = {
                downloadUrl: PATHS.download.get(this.props.particleId, this.props.token, this.props.zoom.selectedRange.displayStartDate, todayUTC),
                displayStartDate: this.props.zoom.selectedRange.displayStartDate,
                displayEndDate: todayUTC,
            };
        }
    }

    handleMonthlyClick = () => {
        this.props.updateRange(this.props.zoom.monthly);
    }

    handleWeeklyClick = () => {
        this.props.updateRange(this.props.zoom.weekly);
    }

    handleDailyClick = () => {
        this.props.updateRange(this.props.zoom.daily);
    }

    handleHourlyClick = () => {
        this.props.updateRange(this.props.zoom.hourly);
    }

    handleRawClick = () => {
        this.props.updateRange(this.props.zoom.raw);
    }

    render() {
        const { usageData, rawData, zoom } = this.props;
        let chartSeries = [];

        if (zoom.selectedRange.zoom === 'raw' && rawData) {
            rawData.forEach(point => {
                const [dateInt, value] = point.split(',');
                const pointArray = [];
                pointArray.push(+dateInt);
                pointArray.push(+value);
                chartSeries.push(pointArray);
            });
        }
        else if (zoom.selectedRange.zoom !== 'raw' && usageData) {
            usageData.forEach(point => {
                const [dateInt, value] = point.split(',');
                const pointArray = [];
                pointArray.push(+dateInt);
                pointArray.push(+value);
                chartSeries.push(pointArray);
            });
        }

        chartSeries = chartSeries.sort((a,b) => a[0] - (b[0]));
        chartSeries.shift();

        return (
            <Card>
                <CardContent>
                    <Typography gutterBottom variant="headline" component="h2">
                        Water Usage
                    </Typography>
                    { this.props.zoom.selectedRange ?
                        (<HighchartsStockChart>
                            <Chart id='chart' zoomType="x" />

                            <RangeSelector allButtonsEnabled='true' buttonTheme={this.buttonTheme}>
                                <RangeSelector.Button count={1} type="year" onClick={this.handleMonthlyClick}>Monthly</RangeSelector.Button>
                                <RangeSelector.Button count={1} type="month" onClick={this.handleWeeklyClick}>Weekly</RangeSelector.Button>
                                <RangeSelector.Button count={7} type="day" onClick={this.handleDailyClick}>Daily</RangeSelector.Button>
                                <RangeSelector.Button count={1} type="day" onClick={this.handleHourlyClick}>Hourly</RangeSelector.Button>
                                <RangeSelector.Button count={1} type="hour" onClick={this.handleRawClick}>Raw</RangeSelector.Button>

                                <RangeSelector.Input boxBorderColor="#7cb5ec" />
                            </RangeSelector>

                            <Tooltip />

                            <XAxis min={this.state.displayStartDate} max={this.state.displayEndDate} events={this.extremesEvent}></XAxis>

                            <YAxis>
                                <AreaSplineSeries id="usage" name="usage" data={chartSeries} />
                            </YAxis>

                            <Navigator>
                                <Navigator.Series seriesId="usage" />
                            </Navigator>
                        </HighchartsStockChart>
                    ) : (<LoadingCircle />) }
                </CardContent>
                <CardActions>
                    <a target='_blank' href={this.state.downloadUrl}>
                        <DownloadIcon />
                    </a>
                </CardActions>
            </Card>
        );
    }
}

export default withHighcharts(MeterUsage, Highcharts);

