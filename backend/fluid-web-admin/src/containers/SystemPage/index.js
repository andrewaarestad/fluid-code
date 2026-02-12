import React from 'react';
import Grid from '@material-ui/core/Grid';
import { connect } from 'react-redux';

import PageContent from '../../components/PageContent';
import ProblemMetersComponent from '../../components/ProblemMetersComponent';
import DataLossComponent from '../../components/DataLossComponent';
import OnlineMetersComponent from '../../components/OnlineMetersComponent';
import DataIngestionComponent from '../../components/DataIngestionComponent';

class SystemPage extends React.Component {

    componentWillMount() {
        document.body.classList.add('system-page');
    }

    componentWillUnmount() {
        document.body.classList.remove('system-page');
    }

    render() {
        return (
            <PageContent>
                <div id="system-page-content">
                    <Grid container spacing={24}>
                    <Grid item xs={6}>
                            <DataLossComponent />
                        </Grid>
                        <Grid item xs={6}>
                            <OnlineMetersComponent />
                        </Grid>
                        <Grid item xs={6}>
                            <DataIngestionComponent />
                        </Grid>
                        <Grid item xs={6}>
                            <ProblemMetersComponent />
                        </Grid>
                    </Grid>
                </div>
            </PageContent>
        )
    }
}

export default connect()(SystemPage);
