const FIRST_DAY_OF_PERIOD = 27
const LAST_DAY_OF_PERIOD = 26
const LOW_INC = 50
const MID_INC = 65
const HIGH_INC = 83
const CREDIT_LIMIT=2500

/* globals Chart:false, feather:false */

class BrowserData {

  constructor() {

    let remaining = document.getElementById('remaining')

    const urlSearchParams = new URLSearchParams(window.location.search);
    const params = Object.fromEntries(urlSearchParams.entries());
  
    this.remcredit = 0
  
    if (params['remaining'] !== undefined) {
      remaining.value= params['remaining']
      this.remcredit = CREDIT_LIMIT - Number(params['remaining'])
    } else {
      remaining.value=""
    }
  
    this.tblHead = document.getElementById('valuesTable_head')
    this.tblBody = document.getElementById('valuesTable_body')
  
  }

  getRemaining() {
    return this.remcredit;  
  }

  getTableHead() {
    return this.tblHead;
  }

  getTableBody() {
    return this.tblBody;
  }

}

(function () {
  'use strict'

  var browserData = new BrowserData();

  let now = new Date();
  let startDate = new Date();
  let endDate = new Date();

  startDate.setDate(FIRST_DAY_OF_PERIOD);
  endDate.setDate(LAST_DAY_OF_PERIOD);
  
  if (now.getDate() >= FIRST_DAY_OF_PERIOD) {

    endDate.setMonth(now.getMonth() + 1 )

  } else {


    startDate.setMonth(now.getMonth() - 1 )
  }

  var labs = [];
  var remSet = [];

  var future = false

  var lowSet = []
  var lowSetFuture = []
  var currentLow = LOW_INC;

  var midSet = []
  var midSetFuture = []
  var currentMid = MID_INC;

  var highSet = []
  var highSetFuture = []
  var currentHigh = HIGH_INC;

  var tr = browserData.getTableHead().getElementsByTagName('tr')[0];
  
  var trLow = document.createElement('tr')
  var tdLow = document.createElement('td')
  tdLow.appendChild(document.createTextNode('Low'))
  trLow.appendChild(tdLow)

  var trMid = document.createElement('tr')
  var tdMid = document.createElement('td')
  tdMid.appendChild(document.createTextNode('Mid'))
  trMid.appendChild(tdMid)

  var trHigh = document.createElement('tr')
  var tdHigh = document.createElement('td')
  tdHigh.appendChild(document.createTextNode('High'))
  trHigh.appendChild(tdHigh)

  browserData.getTableBody().appendChild(trLow);
  browserData.getTableBody().appendChild(trMid);
  browserData.getTableBody().appendChild(trHigh);

  for (var day = startDate; day <= endDate; day.setDate(day.getDate() + 1)) {

    var shortDow = day.toLocaleDateString('en-GB', {'weekday':'short'});

    labs.push(shortDow + ' ' + day.getDate() + '/' + (day.getMonth()+1));

    let th = document.createElement("th")

    if (shortDow === 'Sat' || shortDow === 'Sun') {
      th.style.backgroundColor = 'wheat'
    }

    th.appendChild(document.createTextNode(shortDow))
    th.appendChild(document.createElement('br'))
    th.appendChild(document.createTextNode(day.getDate() + '/' + (day.getMonth()+1)))    
    tr.appendChild(th);
    
    if (!future) {
      lowSet.push(currentLow);
      midSet.push(currentMid);
      highSet.push(currentHigh);
      if (day.getDate() === now.getDate() && day.getMonth === now.getMonth) {
        future = true;
        lowSetFuture.push(currentLow);
        midSetFuture.push(currentMid);
        highSetFuture.push(currentHigh);
      } else {
        lowSetFuture.push(null);
        midSetFuture.push(null);
        highSetFuture.push(null);
      }
    } else {
      lowSet.push(null);
      midSet.push(null);
      highSet.push(null);
      lowSetFuture.push(currentLow);
      midSetFuture.push(currentMid);
      highSetFuture.push(currentHigh);
    }

    remSet.push(browserData.getRemaining())

    let tdLowCell = document.createElement("td")
    tdLowCell.appendChild(document.createTextNode(currentLow))
    tdLowCell.appendChild(document.createElement('br'))
    tdLowCell.appendChild(document.createTextNode(CREDIT_LIMIT - currentLow))
    trLow.appendChild(tdLowCell);

    let tdMidCell = document.createElement("td")
    tdMidCell.appendChild(document.createTextNode(currentMid))
    tdMidCell.appendChild(document.createElement('br'))
    tdMidCell.appendChild(document.createTextNode(CREDIT_LIMIT - currentMid))
    trMid.appendChild(tdMidCell);

    let tdHighCell = document.createElement("td")
    tdHighCell.appendChild(document.createTextNode(currentHigh))
    tdHighCell.appendChild(document.createElement('br'))
    tdHighCell.appendChild(document.createTextNode(CREDIT_LIMIT - currentHigh))
    trHigh.appendChild(tdHighCell);

    if (day.getDate() === now.getDate() && day.getMonth === now.getMonth) {
      th.style.backgroundColor = 'lightblue'
      tdLowCell.style.backgroundColor = 'lightblue'
      tdMidCell.style.backgroundColor = 'lightblue'
      tdHighCell.style.backgroundColor = 'lightblue'
    } else if (shortDow === 'Sat' || shortDow === 'Sun') {
      tdLowCell.style.backgroundColor = 'goldenrod'
      tdMidCell.style.backgroundColor = 'wheat'
      tdHighCell.style.backgroundColor = 'goldenrod'
    }

    if (currentLow < browserData.getRemaining()) {
      tdLowCell.style.color = 'red'
      tdLowCell.style.fontWeight = "900";
      tdLowCell.style.backgroundColor = '#ffbbbb'

    }

    if (currentHigh < browserData.getRemaining()) {
      tdHighCell.style.color = 'red'
      tdHighCell.style.fontWeight = "900";
      tdHighCell.style.backgroundColor = '#ffbbbb'

    }

    if (currentMid < browserData.getRemaining()) {
      tdMidCell.style.color = 'red'
      tdMidCell.style.fontWeight = "900";
      tdMidCell.style.backgroundColor = '#ffdddd'

    }

    currentLow = currentLow + LOW_INC;
    currentMid = currentMid + MID_INC;
    currentHigh = currentHigh + HIGH_INC;

  }


  feather.replace({ 'aria-hidden': 'true' })

  // Graphs
  var ctx = document.getElementById('myChart')
  // eslint-disable-next-line no-unused-vars
  var myChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labs,
      datasets: [        
        {        
        data: lowSet,
        lineTension: 0,
        backgroundColor: '#007bff',
        borderColor: '#007bff',
        borderWidth: 4,
        pointBackgroundColor: '#007bff',
        fill:true
      },
      {
        data: midSet,
        lineTension: 0,
        backgroundColor: '#bbff00',
        borderColor: '#bbff00',
        borderWidth: 4,
        pointBackgroundColor: '#bbff00',
        fill:true
      },
      {
        data: highSet,
        lineTension: 0,
        backgroundColor: '#ff7b00',
        borderColor: '#ff7b00',
        borderWidth: 4,
        pointBackgroundColor: '#ff7b00',
        fill:true
      },
      {
        data: lowSetFuture,
        lineTension: 0,
        //backgroundColor: 'transparent',
        borderColor: '#007bff',
        borderWidth: 4,
        pointBackgroundColor: '#007bff',
        fill:false
      },
      {
        data: midSetFuture,
        lineTension: 0,
        //backgroundColor: 'transparent',
        borderColor: '#bbff00',
        borderWidth: 4,
        pointBackgroundColor: '#bbff00',
        fill:false
      },
      {
        data: highSetFuture,
        lineTension: 0,
        //backgroundColor: 'transparent',
        borderColor: '#ff7b00',
        borderWidth: 4,
        pointBackgroundColor: '#ff7b00',
        fill:false
      }
      ,
      {
        data: remSet,
        lineTension: 0,
        backgroundColor: 'lightblue',
        borderColor: 'lightblue',
        borderWidth: 4,
        pointBackgroundColor: 'lightblue',
        fill:false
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
      },
      plugins: {
        filler: {
            propagate: false
        }
      }
    }
  })
})()

function loadNewRemainingCredit() {

  let remaining = document.getElementById('remaining')

  let newLoc = location.toString() + "?remaining=" + remaining.value;

  if (location.search) {
    newLoc = (location.toString().replace(search, "?remaining=" + remaining.value));
  }

  window.location = newLoc
  
}
