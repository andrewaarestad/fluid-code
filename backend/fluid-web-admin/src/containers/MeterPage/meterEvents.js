import React from 'react';
import Table from '@material-ui/core/Table';
import TableBody from '@material-ui/core/TableBody';
import TableCell from '@material-ui/core/TableCell';
import TableHead from '@material-ui/core/TableHead';
import TableRow from '@material-ui/core/TableRow';
import Card from '@material-ui/core/Card';
import CardContent from '@material-ui/core/CardContent';
import Typography from '@material-ui/core/Typography';


export default class MeterEvents extends React.Component{
 render() {
     const date = new Date('2018-08-19');
     const date2 = new Date('2018-09-06');
    // console.log('rendering events');
    return (
        <Card>
            <CardContent>
                <Typography gutterBottom variant="headline" component="h2">
                    Meter Events
                </Typography>
                <Table>
                    <TableHead>
                        <TableRow>
                        <TableCell>Type</TableCell>
                        <TableCell>Date</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        <TableRow>
                            <TableCell component="th" scope="row">Event 1</TableCell>
                            <TableCell>{new Intl.DateTimeFormat().format(date)}</TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell component="th" scope="row">Event 2</TableCell>
                            <TableCell>{new Intl.DateTimeFormat().format(date2)}</TableCell>
                        </TableRow>
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );}
}
