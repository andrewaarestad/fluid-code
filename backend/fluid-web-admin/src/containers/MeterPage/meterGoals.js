import React from 'react';
import Card from '@material-ui/core/Card';
import CardContent from '@material-ui/core/CardContent';
import Typography from '@material-ui/core/Typography';
import Table from '@material-ui/core/Table';
import TableBody from '@material-ui/core/TableBody';
import TableCell from '@material-ui/core/TableCell';
import TableHead from '@material-ui/core/TableHead';
import TableRow from '@material-ui/core/TableRow';

export default class MeterGoals extends React.Component{

 render() {
    const { goalData } = this.props;
    // console.log('rendering goals', goalData);
    return (
        <Card>
        <CardContent>
            <Typography gutterBottom variant="headline" component="h2">
                Meter Goals
            </Typography>
            { goalData && goalData.length ? (
            <Table>
                <TableHead>
                    <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>Progress</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {goalData.map(g => {
                        return (
                        <TableRow key={g.id}>
                            <TableCell component="th" scope="row">{g.name}</TableCell>
                            <TableCell>{g.progress_percentage}</TableCell>
                        </TableRow>
                        );
                    })}
                </TableBody>
            </Table> ) : <p>No goals defined</p>}

        </CardContent>
    </Card>
    );
}
}
