import './PageContent.scss'

import React from 'react';

export default class PageContent extends React.Component {
    render() {
        return (
            <main className="c-page-content">
                {this.props.children}
            </main>
        );
    }
}
