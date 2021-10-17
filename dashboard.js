var browserData = null;
var dataCalc = null;
var chartData = null;
var tableRender = null;
var sideBarRender = null;

/* globals Chart:false, feather:false */

class BrowserData {

  constructor() {

    data.remaining = document.getElementById('remaining')
    data.remaining.addEventListener('keydown', e => {
      if (e.key == 'Enter') {
        loadNewaccountBalance();
      }
    })

    const urlSearchParams = new URLSearchParams(window.location.search);
    const params = Object.fromEntries(urlSearchParams.entries());

    if (params['remaining'] !== undefined) {
      data.remaining.value = params['remaining']
      data.accountBalance = data.creditLimit - Number(params['remaining'])
      data.balanceSet = true
    } else {
      data.remaining.value = ""
      data.balanceSet = false
    }

    data.tblHead = document.getElementById('valuesTable_head')
    data.tblBody = document.getElementById('valuesTable_body')
    data.sideitems = document.getElementById('sideitems')

  }

}

class DataSet {

  constructor(target, start) {

    this.set = []
    this.setFuture = []
    this.setHistory = []
    this.target = target;
    this.current = start;
    this.greenDay =  null;
    this.inc = 0;
    this.futureInc = 0;
    this.actual = false;
    
  }

  calibrate(actual) {

    this.actual = actual;

    if (actual) {
      this.target = ((this.current / (data.currentDayNum)) * data.dayCount);
      this.current = 0;
    }

    let targetInc = (this.target / data.dayCount);
    console.log('target', this.target)
    console.log('target inc', targetInc)

    this.inc = targetInc;
    this.futureInc = targetInc;
    this.current = this.current + targetInc;

    /*
    if (data.balanceSet) {
      
      //this.inc = (data.accountBalance / data.currentDayNum);

      //if (targetInc > this.inc) {
        
      //}

      this.current = this.current + this.inc
      if (data.accountBalance >= this.target) {
        this.futureInc = 0  
          
      } else {
        this.futureInc = (this.target - data.accountBalance) / (data.dayCount - (data.currentDayNum -1));        
        console.log(this.target, data.accountBalance, data.dayCount, data.currentDayNum -1)
        console.log((this.target - data.accountBalance), (data.dayCount -  (data.currentDayNum -1)))
        console.log('future inc', this.futureInc, 'target int', targetInc)
        if (this.futureInc > targetInc) {
          this.futureInc = targetInc
        }
      }
    } else {
      this.inc = targetInc;
      
      this.futureInc = this.inc
    }
    */
    
  }

  pushDate(day) {

    if (this.actual && (day <= data.now)) {
      
      data.spentSoFar = this.current;
      console.log('spent so far', data.spentSoFar)
    }

    var setData = {
      amount: this.current, 
      available: data.creditLimit - this.current,
      over: this.current - data.spentSoFar,
      isOver: (this.current - data.spentSoFar) < 0

    };
    this.set.push(setData)
    if (day >= data.now) {
      this.setFuture.push(this.current)
      if (day.getDate() == data.now.getDate() && day.getMonth() == data.now.getMonth()) {
        
        this.setHistory.push(this.current)
      }
      this.current = this.current + this.futureInc
    } else {
      this.setHistory.push(this.current)
      this.setFuture.push(null)
      this.current = this.current + this.inc
    }
    
    if (!setData.isOver && !this.greenDay) {
      this.greenDay = this.set.length;
    }
  }

}

class Labels {

  constructor() {
    this.chartLabels = []
    this.tableLabels = []
  }

  pushDate(day) {

    var shortDow = day.toLocaleDateString('en-GB', { 'weekday': 'short' });
    var today = (day.getDate() == data.now.getDate() && day.getMonth() == data.now.getMonth());

    this.chartLabels.push(shortDow + ' ' + day.getDate() + '/' + (day.getMonth() + 1));

    this.tableLabels.push({
      text: [shortDow, day.getDate() + '/' + (day.getMonth() + 1)],
      weekend: (shortDow == 'Sat' || shortDow == 'Sun'),
      today: today
    });

    if (today) {
      data.currentDayNum = this.tableLabels.length;
    }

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

    for (var day = new Date(data.startDate.getTime()); day <= data.endDate; day.setDate(day.getDate() + 1)) {

      data.labels.pushDate(day);
    }

    data.dayCount = data.labels.tableLabels.length;

    data.dataSets.forEach(dSet => {
      console.log('calibrate', dSet.name)
      if (dSet.remainingSet) {
        dSet.dataSet = new DataSet(0, data.accountBalance);
        dSet.dataSet.calibrate(true)
      } else {
        dSet.dataSet.calibrate(false)
      }
    });

    for (var day = new Date(data.startDate.getTime()); day <= data.endDate; day.setDate(day.getDate() + 1)) {
      data.dataSets.forEach(dSet => {
        if (dSet.remainingSet) {
          dSet.dataSet.pushDate(day);
        }
      });
      data.dataSets.forEach(dSet => {
        if (!dSet.remainingSet) {
          dSet.dataSet.pushDate(day);
        }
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

class TableRender {

  constructor() {
    let headerRow = data.tblHead.getElementsByTagName('tr')[0];

    data.dataSets.forEach(dSet => {      
      
      if (dSet.tabelate) {
        var tr = document.createElement('tr')
        var td = document.createElement('th')
        td.appendChild(document.createTextNode(dSet.name))
        tr.appendChild(td)

        data.tblBody.appendChild(tr);
        dSet.dataTR = tr;
      }

    })

    var idx = 0;

    data.labels.tableLabels.forEach(tblLabel => {

      let th = document.createElement("th")

      if (tblLabel.weekend) {
        th.style.backgroundColor = 'wheat'
      }
      if (tblLabel.today) {
        th.style.backgroundColor = 'lightblue'
      }
      var first = true;
      tblLabel.text.forEach(text => {
        if (first) {
          first = false;
        } else {
          th.appendChild(document.createElement('br'))  
        }
        th.appendChild(document.createTextNode(text))
      })

      headerRow.appendChild(th);
      
      data.dataSets.forEach(dSet => {      
      
        if (dSet.tabelate) {
          var tr = dSet.dataTR;
          var td = document.createElement('td')
          td.appendChild(document.createTextNode(dSet.dataSet.set[idx].amount.toFixed(2)))
          td.appendChild(document.createElement('br'))
          td.appendChild(document.createTextNode(dSet.dataSet.set[idx].available.toFixed(2)))
          td.appendChild(document.createElement('br'))
          td.appendChild(document.createTextNode(dSet.dataSet.set[idx].over.toFixed(2)))
          tr.appendChild(td)

          if (tblLabel.weekend) {
            td.style.backgroundColor = 'wheat'
          }
          if (tblLabel.today) {
            td.style.backgroundColor = 'lightblue'
          }
          if (dSet.dataSet.set[idx].over < 0) {
            td.style.backgroundColor = 'pink'
            td.style.color = 'red'
            td.style.fontWeight = 'bold'
          }
  
        }
  
      })

      idx++;

    });

  }

}

class SideBarRender {

  constructor() {

    this.addItem('Day: ' + data.currentDayNum + '/' + data.dayCount, 'clock');
    this.addItem('Credit Limit: ' + data.creditLimit.toFixed(2), 'dollar-sign');
    this.addItem('Current Balance: ' + data.accountBalance.toFixed(2), 'dollar-sign');
    this.addItem('Remaining: ' + (data.creditLimit - data.accountBalance).toFixed(2), 'dollar-sign');

    data.dataSets.forEach(dSet => {      
      if (dSet.tabelate) {
        var isOver = dSet.dataSet.set[data.currentDayNum-1].isOver
        var color = 'green';
        if (isOver) {
          color='red'
        }
        this.addItem('Remaining ' + dSet.name + ' : ' + (dSet.dataSet.set[data.currentDayNum-1].over).toFixed(2), 'dollar-sign', color);
        if (isOver) {          
          if (dSet.dataSet.greenDay) {
            this.addItem('Back to green ' + dSet.name + ' : ' + (data.labels.chartLabels[dSet.dataSet.greenDay-1]), 'dollar-sign', 'green');
          } else {
            this.addItem('Blown Budget ' + dSet.name, 'dollar-sign', 'red');
          }
        }
      }
    })

  }

  addItem(text, feather, color='black') {
    var li = document.createElement('li');
    var a = document.createElement('a');

    a.style.color = color

    var span = document.createElement('span');
    span.dataset.feather = feather
    a.append(span)
    a.appendChild(document.createTextNode(text));
    li.appendChild(a)
    li.className = "nav-item"
    a.className = "nav-link"
    data.sideitems.appendChild(li)
  }

}

let data = {
  firstDay: 27,
  lastDay: 26,
  creditLimit: 2500,
  accountBalance: 0,
  dataSets: [
    {
      id: 'REMAINING',
      name: "Remaining",
      tabelate: true,
      remainingSet: true,
      dataSet: null,
      colors: {
        back: 'lightblue',
        point: 'lightblue',
        border: 'lightblue'
      }
    },
    {
    id: 'LOW',
    name: "Low",
    dataSet: new DataSet(1500, 0),
    remainingSet: false,
    tabelate: true,
    colors: {
      back: '#007bff',
      point: '#007bff',
      border: '#007bff'
    }
  },
  {
    id: 'MED',
    name: "Medium",
    dataSet: new DataSet(2000, 0),
    remainingSet: false,
    tabelate: true,
    colors: {
      back: '#bbff00',
      point: '#bbff00',
      border: '#bbff00'
    }
  },
  {
    id: 'HIGH',
    name: "High",
    dataSet: new DataSet(2500, 0),
    tabelate: true,
    remainingSet: false,
    colors: {
      back: '#ff7b00',
      point: '#ff7b00',
      border: '#ff7b00'
    }
  }
  
  ],
  remaining: null,
  tblBody: null,
  tblHead: null,
  now: new Date(),
  startDate: new Date(),
  endDate: new Date(),
  labels: new Labels(),
  balanceSet: null
};

(function () {
  'use strict'

  browserData = new BrowserData();

  dataCalc = new DataCalc(data.accountBalance);

  chartData = new ChartDataBuilder();

  tableRender = new TableRender();

  sideBarRender = new SideBarRender();

  feather.replace({ 'aria-hidden': 'true' })

  // Graphs
  var ctx = document.getElementById('myChart')
  // eslint-disable-next-line no-unused-vars
  var myChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.labels.getChartLabels(),
      datasets: chartData.chartDataSets,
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

function loadNewaccountBalance() {

  let remaining = document.getElementById('remaining')

  let newLoc = location.toString() + "?remaining=" + remaining.value;

  if (location.search) {
    newLoc = (location.toString().replace(location.search, "?remaining=" + remaining.value));
  }

  window.location = newLoc

}


