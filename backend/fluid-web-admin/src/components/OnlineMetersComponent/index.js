import './OnlineMetersComponent.scss';

import React from 'react';
import Card from '@material-ui/core/Card';
import CardContent from '@material-ui/core/CardContent';
import Typography from '@material-ui/core/Typography';

export default class OnlineMetersComponent extends React.Component{
 render() {
    const imgSrc = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTCqqCRTpkhvaDhlBwRjjWQcAqiARz06J79PFFYz41MokePVZf4';
    return (
        <Card>
            <CardContent>
                <Typography gutterBottom variant="headline" component="h2">
                    Online Meter Count
                </Typography>
                <img src={imgSrc} alt={`online meter count graph`} className="img-responsive" />
            </CardContent>
        </Card>
    );}
}
