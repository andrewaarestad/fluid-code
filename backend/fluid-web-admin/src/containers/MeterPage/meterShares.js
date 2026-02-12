import React from 'react';
import Card from '@material-ui/core/Card';
import CardContent from '@material-ui/core/CardContent';
import Typography from '@material-ui/core/Typography';
import Table from '@material-ui/core/Table';
import TableBody from '@material-ui/core/TableBody';
import TableCell from '@material-ui/core/TableCell';
import TableHead from '@material-ui/core/TableHead';
import TableRow from '@material-ui/core/TableRow';

export default class MeterShares extends React.Component{

 render() {
    // console.log('RENDERING SHARES', this.props);
    const { shareData } = this.props;
    return (
        <Card>
        <CardContent>
            <Typography gutterBottom variant="headline" component="h2">
                Meter Sharing
            </Typography>
            { shareData && shareData.length ? (
            <Table>
                <TableHead>
                    <TableRow>
                        <TableCell>User Id</TableCell>
                        <TableCell>Date</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {shareData.map(g => {
                        return (
                        <TableRow key={g.id}>
                            <TableCell component="th" scope="row">{g.userId}</TableCell>
                            <TableCell>{new Intl.DateTimeFormat().format(g.createdAt)}</TableCell>
                        </TableRow>
                        );
                    })}
                </TableBody>
            </Table> ) : <p>No sharing defined</p>}

        </CardContent>
    </Card>
    );}
}
