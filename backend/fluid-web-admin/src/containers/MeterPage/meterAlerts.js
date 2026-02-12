import React from 'react';
import Card from '@material-ui/core/Card';
import CardContent from '@material-ui/core/CardContent';
import Typography from '@material-ui/core/Typography';
import Table from '@material-ui/core/Table';
import TableBody from '@material-ui/core/TableBody';
import TableCell from '@material-ui/core/TableCell';
import TableHead from '@material-ui/core/TableHead';
import TableRow from '@material-ui/core/TableRow';

export default class MeterAlerts extends React.Component{

 render() {
    // console.log('rendering alerts', this.props);
    const { alertData } = this.props;
    return (
        <Card>
        <CardContent>
            <Typography gutterBottom variant="headline" component="h2">
                Meter Alerts
            </Typography>
            { alertData && alertData.length ? (
            <Table>
                <TableHead>
                    <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>Triggered</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {alertData.map(a => {
                        return (
                        <TableRow key={a.id}>
                            <TableCell component="th" scope="row">{a.name}</TableCell>
                            <TableCell>{a.stateTransitionedAt_triggered}</TableCell>
                        </TableRow>
                        );
                    })}
                </TableBody>
            </Table> ) : <p>No alerts defined</p>}

        </CardContent>
    </Card>
    );}
}
