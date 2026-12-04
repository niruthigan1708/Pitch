// Icons render as plain host components in tests (no native font loading).
const React = require('react');

module.exports = {
  createIconSet: () => {
    const Icon = props => React.createElement('Icon', props);
    return Icon;
  },
};
