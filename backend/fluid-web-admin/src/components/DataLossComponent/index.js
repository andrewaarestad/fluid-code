import './DataLossComponent.scss';

import React from 'react';
import Card from '@material-ui/core/Card';
import CardContent from '@material-ui/core/CardContent';
import Typography from '@material-ui/core/Typography';

export default class DataLossComponent extends React.Component{
 render() {
    const imgSrc = 'https://i.stack.imgur.com/jz2dO.png';
    return (
        <Card>
            <CardContent>
                <Typography gutterBottom variant="headline" component="h2">
                    Data Loss
                </Typography>
                <img src={imgSrc} alt={`Lizard chart`} className="img-responsive" />
            </CardContent>
        </Card>
    );}
}

