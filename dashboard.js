/* globals Chart:false, feather:false */

(function () {
  'use strict'

  let now = new Date();
  let startDate = new Date();
  let endDate = new Date();

  startDate.setDate(27);
  endDate.setDate(26);
  
  if (now.getDate() >= 27) {

    endDate.setMonth(now.getMonth() + 1 )

  } else {


    startDate.setMonth(now.getMonth() - 1 )
  }

  console.log(now, now.getDate(), now.getMonth())
  console.log(startDate, startDate.getDate(), startDate.getMonth())
  console.log(endDate, endDate.getDate(), endDate.getMonth())

  var labs = [];

  var lowSet = []
  var currentLow = 50;

  var midSet = []
  var currentMid = 65;

  var highSet = []
  var currentHigh = 83;

  for (var day = startDate; day <= endDate; day.setDate(day.getDate() + 1)) {

    labs.push(day.getDate());
    
    lowSet.push(currentLow);
    midSet.push(currentMid);
    highSet.push(currentHigh);

    currentLow = currentLow + 50;
    currentMid = currentMid + 65;
    currentHigh = currentHigh + 83;

  }


  feather.replace({ 'aria-hidden': 'true' })

  // Graphs
  var ctx = document.getElementById('myChart')
  // eslint-disable-next-line no-unused-vars
  var myChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labs,
      datasets: [{
        data: lowSet,
        lineTension: 0,
        backgroundColor: 'transparent',
        borderColor: '#007bff',
        borderWidth: 4,
        pointBackgroundColor: '#007bff'
      },
      {
        data: midSet,
        lineTension: 0,
        backgroundColor: 'transparent',
        borderColor: '#bbff00',
        borderWidth: 4,
        pointBackgroundColor: '#bbff00'
      },
      {
        data: highSet,
        lineTension: 0,
        backgroundColor: 'transparent',
        borderColor: '#ff7b00',
        borderWidth: 4,
        pointBackgroundColor: '#ff7b00'
      }]
    },
    options: {
      scales: {
        yAxes: [{
          ticks: {
            beginAtZero: false
          }
        }]
      },
      legend: {
        display: false
      }
    }
  })
})()
