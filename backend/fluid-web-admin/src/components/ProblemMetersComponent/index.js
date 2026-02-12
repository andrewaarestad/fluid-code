import React from 'react';
import Table from '@material-ui/core/Table';
import TableBody from '@material-ui/core/TableBody';
import TableCell from '@material-ui/core/TableCell';
import TableHead from '@material-ui/core/TableHead';
import TableRow from '@material-ui/core/TableRow';
import Card from '@material-ui/core/Card';
import CardActions from '@material-ui/core/CardActions';
import CardContent from '@material-ui/core/CardContent';
import Button from '@material-ui/core/Button';
import Typography from '@material-ui/core/Typography';

let id = 0;
function createData(name, calories, fat, carbs, protein) {
  id += 1;
  return { id, name, calories, fat, carbs, protein };
}

const data = [
  createData('Lorem', 159, 6.0, 24, 4.0),
  createData('Ipsum Dolor', 237, 9.0, 37, 4.3),
  createData('Si Amet', 262, 16.0, 24, 6.0),
  createData('Consectetur', 305, 3.7, 67, 4.3)
];

export default class ProblemMetersComponent extends React.Component{
 render() {
    return (
        <Card>
        <CardContent>
            <Typography gutterBottom variant="headline" component="h2">
                Problem Meters
            </Typography>
            <Table>
          <TableHead>
            <TableRow>
              <TableCell></TableCell>
              <TableCell>Lorem</TableCell>
              <TableCell>Ipsum</TableCell>
              <TableCell>Dolor</TableCell>
              <TableCell>Si Amet</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.map(n => {
              return (
                <TableRow key={n.id}>
                  <TableCell component="th" scope="row">
                    {n.name}
                  </TableCell>
                  <TableCell>{n.calories}</TableCell>
                  <TableCell>{n.fat}</TableCell>
                  <TableCell>{n.carbs}</TableCell>
                  <TableCell>{n.protein}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        </CardContent>
        <CardActions>
            <Button size="small" color="primary">
                Lorem
            </Button>
            <Button size="small" color="primary">
                Ipsum
            </Button>
        </CardActions>
    </Card>
    );}
}
