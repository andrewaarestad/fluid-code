import './Logo.scss';

import React from 'react';
import PropTypes from 'prop-types';

export default class Logo extends React.Component {
    static propTypes = {
        className: PropTypes.string,
        orientation: PropTypes.oneOf(['horizontal', 'stacked'])
    };

    render() {
        return (
            <div className={`c-logo ${this.props.className || ''}`}>
                {this.props.orientation === 'horizontal' ? (
                    <img src="/img/fluid_logo_black.png" alt="FLUID" />
                ) : (
                    <img src="/img/fluid_logo_black.png" alt="FLUID" />
                )}
            </div>
        )
    }
}
