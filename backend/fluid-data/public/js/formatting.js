var Formatting = {
  formatMs: function(ms){
    return formatHours(ms / 3600000);
  },

  formatHours: formatHours,

  formatDollars: function(amt){
    if (amt != null) {
      return "$" + numeral(amt).format("0.00");
    } else {
      return null;
    }
  }
};

function formatHours(hours){
  return numeral(hours).format("0.00");
}