var browserData = null;
var dataCalc = null;
var chartData = null;

/* globals Chart:false, feather:false */

class BrowserData {

  constructor() {

    data.remaining = document.getElementById('remaining')

    const urlSearchParams = new URLSearchParams(window.location.search);
    const params = Object.fromEntries(urlSearchParams.entries());

    if (params['remaining'] !== undefined) {
      data.remaining.value = params['remaining']
      data.remainingCredit = data.creditLimit - Number(params['remaining'])
    } else {
      data.remaining.value = ""
    }

    data.tblHead = document.getElementById('valuesTable_head')
    data.tblBody = document.getElementById('valuesTable_body')

  }

}

class DataSet {

  constructor(inc, start) {

    this.set = []
    this.setFuture = []
    this.setHistory = []
    this.inc = inc;
    this.current = start + inc;

  }

  pushDate(day) {
    this.set.push(this.current)
    if (day >= data.now) {
      this.setFuture.push(this.current)
      if (day.getDate() == data.now.getDate() && day.getMonth() == data.now.getMonth()) {
        console.log('hitting')
        this.setHistory.push(this.current)
      }
    } else {
      this.setHistory.push(this.current)
      this.setFuture.push(null)
    }
    this.current = this.current + this.inc
  }

}

class Labels {

  constructor() {
    this.chartLabels = []
    this.tableLabels = []
  }

  pushDate(day) {

    var shortDow = day.toLocaleDateString('en-GB', { 'weekday': 'short' });

    this.chartLabels.push(shortDow + ' ' + day.getDate() + '/' + (day.getMonth() + 1));

    this.tableLabels.push([shortDow, day.getDate() + '/' + (day.getMonth() + 1)]);

  }

  getChartLabels() {
    return this.chartLabels;
  }

  getTableLabels() {
    return this.tableLabels;
  }

}

class DataCalc {

  constructor(remcredit) {

    this.calcDates();

    data.dataSets.forEach(dSet => {
      if (dSet.remainingSet) {
        dSet.dataSet = new DataSet(0, data.remainingCredit);
      }
    });

    this.loopDates();

  }

  calcDates() {
    data.startDate.setDate(data.firstDay);
    data.endDate.setDate(data.lastDay);

    if (data.now.getDate() >= data.firstDay) {

      data.endDate.setMonth(data.now.getMonth() + 1)

    } else {

      data.startDate.setMonth(data.now.getMonth() - 1)

    }
  }

  loopDates() {

    for (var day = data.startDate; day <= data.endDate; day.setDate(day.getDate() + 1)) {

      data.labels.pushDate(day);

      data.dataSets.forEach(dSet => {
        dSet.dataSet.pushDate(day);
      });

    }

  }

}

class ChartDataBuilder {

  constructor() {
    this.chartDataSets = [];

    data.dataSets.forEach(dSet => {
      this.pushDataSet(dSet, true);
      this.pushDataSet(dSet, false);

    });

  }

  pushDataSet(dSet, future) {

    var dataSet = dSet.dataSet.setHistory;

    if (future) {
      dataSet = dSet.dataSet.setFuture;
    }

    this.chartDataSets.push({
      data: dataSet,
      lineTension: 0,
      backgroundColor: dSet.colors.back,
      borderColor: dSet.colors.border,
      borderWidth: 4,
      pointBackgroundColor: dSet.colors.point,
      fill: !future
    });
  }

}

let data = {
  firstDay: 27,
  lastDay: 26,
  creditLimit: 2500,
  remainingCredit: 0,
  dataSets: [{
    id: 'LOW',
    name: "Low",
    dataSet: new DataSet(50, 0),
    remainingSet: false,
    colors: {
      back: '#007bff',
      point: '#007bff',
      border: '#007bff'
    }
  },
  {
    id: 'MED',
    name: "Medium",
    dataSet: new DataSet(65, 0),
    remainingSet: false,
    colors: {
      back: '#bbff00',
      point: '#bbff00',
      border: '#bbff00'
    }
  },
  {
    id: 'HIGH',
    name: "High",
    dataSet: new DataSet(83, 0),
    remainingSet: false,
    colors: {
      back: '#ff7b00',
      point: '#ff7b00',
      border: '#ff7b00'
    }
  },
  {
    id: 'REMAINING',
    name: "Remaining",
    tabelate: false,
    remainingSet: true,
    dataSet: null,
    colors: {
      back: 'lightblue',
      point: 'lightblue',
      border: 'lightblue'
    }
  }],
  remaining: null,
  tblBody: null,
  tblHead: null,
  now: new Date(),
  startDate: new Date(),
  endDate: new Date(),
  labels: new Labels()
};

(function () {
  'use strict'

  browserData = new BrowserData();

  dataCalc = new DataCalc(data.remainingCredit);

  chartData = new ChartDataBuilder();

  /*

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

  

    

    

    let th = document.createElement("th")

    if (shortDow === 'Sat' || shortDow === 'Sun') {
      th.style.backgroundColor = 'wheat'
    }

    th.appendChild(document.createTextNode(shortDow))
    th.appendChild(document.createElement('br'))
    th.appendChild(document.createTextNode(day.getDate() + '/' + (day.getMonth() + 1)))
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
  */


  feather.replace({ 'aria-hidden': 'true' })

  // Graphs
  var ctx = document.getElementById('myChart')
  // eslint-disable-next-line no-unused-vars
  var myChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.labels.getChartLabels(),
      datasets: chartData.chartDataSets,
      /*[
        {
          data: [],
          lineTension: 0,
          backgroundColor: '#007bff',
          borderColor: '#007bff',
          borderWidth: 4,
          pointBackgroundColor: '#007bff',
          fill: true
        }
        /*,
        {
          data: midSet,
          lineTension: 0,
          backgroundColor: '#bbff00',
          borderColor: '#bbff00',
          borderWidth: 4,
          pointBackgroundColor: '#bbff00',
          fill: true
        },
        {
          data: highSet,
          lineTension: 0,
          backgroundColor: '#ff7b00',
          borderColor: '#ff7b00',
          borderWidth: 4,
          pointBackgroundColor: '#ff7b00',
          fill: true
        },
        {
          data: lowSetFuture,
          lineTension: 0,
          //backgroundColor: 'transparent',
          borderColor: '#007bff',
          borderWidth: 4,
          pointBackgroundColor: '#007bff',
          fill: false
        },
        {
          data: midSetFuture,
          lineTension: 0,
          //backgroundColor: 'transparent',
          borderColor: '#bbff00',
          borderWidth: 4,
          pointBackgroundColor: '#bbff00',
          fill: false
        },
        {
          data: highSetFuture,
          lineTension: 0,
          //backgroundColor: 'transparent',
          borderColor: '#ff7b00',
          borderWidth: 4,
          pointBackgroundColor: '#ff7b00',
          fill: false
        }
        ,
        {
          data: remSet,
          lineTension: 0,
          backgroundColor: 'lightblue',
          borderColor: 'lightblue',
          borderWidth: 4,
          pointBackgroundColor: 'lightblue',
          fill: false
        }
      
     ]*/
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
