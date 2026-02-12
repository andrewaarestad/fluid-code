import './NavDrawer.scss';

import React from 'react';
import PropTypes from 'prop-types';
import classNames from 'classnames';
import { withStyles } from '@material-ui/core/styles';
import Drawer from '@material-ui/core/Drawer';
import AppBar from '@material-ui/core/AppBar';
import Toolbar from '@material-ui/core/Toolbar';
import Typography from '@material-ui/core/Typography';
import List from '@material-ui/core/List';
import ListItem from '@material-ui/core/ListItem';
import ListItemIcon from '@material-ui/core/ListItemIcon';
import ListItemText from '@material-ui/core/ListItemText';
import Collapse from '@material-ui/core/Collapse';
import ExpandLess from '@material-ui/icons/ExpandLess';
import ExpandMore from '@material-ui/icons/ExpandMore';
import MetersIcon from '@material-ui/icons/NetworkCheck';
import UsersIcon from '@material-ui/icons/AccountCircle';
import SystemIcon from '@material-ui/icons/Language';
import LogoutIcon from '@material-ui/icons/ExitToApp';
import { Link } from 'react-router';

const drawerWidth = 240;

const styles = theme => ({
  root: {
    flexGrow: 1,
  },
  appFrame: {
    height: '100%',
    zIndex: 1,
    overflow: 'hidden',
    position: 'relative',
    display: 'flex',
    width: '100%'
  },
  appBar: {
    width: `calc(100% - ${drawerWidth}px)`,
    'background-color': '#3DB0F1'
  },
  'appBar-left': {
    marginLeft: drawerWidth
  },
  'appBar-right': {
    marginRight: drawerWidth
  },
  drawerPaper: {
    position: 'relative',
    width: drawerWidth
  },
  toolbar: theme.mixins.toolbar,
  content: {
    flexGrow: 1,
    backgroundColor: theme.palette.background.default,
    padding: theme.spacing.unit * 3
  },
});

class NavDrawer extends React.Component {
  state = {
    anchor: 'left',
    metersMenuOpen: false,
    usersMenuOpen: true
  };

  submenus = {
      meters: 0,
      users: 1
  }

  handleChange = event => {
    this.setState({
      anchor: event.target.value,
    });
  };

  handleClick = menu => {
      switch (menu) {
        case this.submenus.meters: {
        this.setState(state => ({ metersMenuOpen: !state.metersMenuOpen }));
        break;
        }

        case this.submenus.users: {
        this.setState(state => ({ usersMenuOpen: !state.usersMenuOpen }));
        break;
        }

        default: {
            console.log('Invalid menu clicked');
        }
      }
  };

  render() {
    const { classes } = this.props;
    const { anchor } = this.state;

    const drawer = (
      <Drawer
        variant="permanent"
        classes={{
          paper: classes.drawerPaper,
        }}
        anchor={anchor}>
        <div className={classes.toolbar} />
        <List component="nav">
            <img className='drawer-logo' src="/img/fluid_logo_black.png" alt="FLUID" />

            <Link to="/system">
                <ListItem>
                    <ListItemIcon>
                        <SystemIcon />
                    </ListItemIcon>
                    <ListItemText inset primary='SYSTEM'/>
                </ListItem>
            </Link>

            <ListItem button onClick={(e) => this.handleClick(this.submenus.meters, e)}>
                <ListItemIcon>
                    <MetersIcon />
                </ListItemIcon>
                <ListItemText inset primary="METERS" />
                {this.state.metersMenuOpen ? <ExpandLess /> : <ExpandMore />}
            </ListItem>
            <Collapse in={this.state.metersMenuOpen} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
                <Link to="/meters">
                    <ListItem button className={classes.nested}>
                        <ListItemText inset primary={ 'Status' } />
                    </ListItem>
                </Link>
            </List>
            </Collapse>

            <ListItem button onClick={(e) => this.handleClick(this.submenus.users, e)}>
                <ListItemIcon>
                    <UsersIcon />
                </ListItemIcon>
                <ListItemText inset primary="USERS" />
                {this.state.usersMenuOpen ? <ExpandLess /> : <ExpandMore />}
            </ListItem>
            <Collapse in={this.state.usersMenuOpen} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
                <Link to="/Users">
                    <ListItem button className={classes.nested}>
                        <ListItemText inset primary={ 'List' } />
                    </ListItem>
                </Link>
            </List>
            </Collapse>

            <Link to="/logout">
                <ListItem button>
                    <ListItemIcon>
                        <LogoutIcon />
                    </ListItemIcon>
                    <ListItemText inset primary={ 'LOG OUT' } />
                </ListItem>
            </Link>
        </List>
      </Drawer>
    );

    let before = null;
    let after = null;

    if (anchor === 'left') {
      before = drawer;
    } else {
      after = drawer;
    }

    return (
      <div className={classes.root}>
        <div className={classes.appFrame}>
          <AppBar
            position="absolute"
            className={classNames(classes.appBar, classes[`appBar-${anchor}`])}
          >
            <Toolbar>
                <Typography variant="title" color="inherit" noWrap>
                    &nbsp;
                </Typography>
            </Toolbar>
          </AppBar>
          {before}
          <main className={classes.content}>
            <div className={classes.toolbar} />
            {this.props.children}
          </main>
          {after}
        </div>
      </div>
    );
  }
}

NavDrawer.propTypes = {
  classes: PropTypes.object.isRequired,
};

export default withStyles(styles)(NavDrawer);
