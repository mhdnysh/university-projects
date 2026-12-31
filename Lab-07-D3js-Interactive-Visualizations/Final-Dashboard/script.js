// ==========================================
// Walmart Sales Dashboard
// D3.js
// ==========================================

// ---------- SVG Sizes ----------

const lineWidth = 900;
const lineHeight = 400;

const barWidth = 900;
const barHeight = 450;

const donutWidth = 450;
const donutHeight = 450;

const scatterWidth = 550;
const scatterHeight = 450;


// ---------- Tooltip ----------

const tooltip = d3.select("#tooltip");


// ---------- Dashboard State ----------

let allData = [];

let currentStore = "All";
let currentHoliday = "All";
let currentYear = "All";


// ==========================================
// Load CSV
// ==========================================

d3.csv("Walmart_Sales.csv").then(function(data){

    data.forEach(function(d){

        d.Store = +d.Store;

        d.Weekly_Sales = +d.Weekly_Sales;

        d.Holiday_Flag = +d.Holiday_Flag;

        d.Temperature = +d.Temperature;

        d.Fuel_Price = +d.Fuel_Price;

        d.CPI = +d.CPI;

        d.Unemployment = +d.Unemployment;

        d.Date = new Date(d.Date);

    });

    allData = data;

    createFilters(data);

    updateDashboard();

});


// ==========================================
// Create Filters
// ==========================================

function createFilters(data){

    //----------------------------------------
    // Store Filter
    //----------------------------------------

    let stores = [...new Set(data.map(d=>d.Store))];

    stores.sort((a,b)=>a-b);

    stores.unshift("All");

    d3.select("#storeFilter")
        .selectAll("option")
        .data(stores)
        .enter()
        .append("option")
        .attr("value",d=>d)
        .text(d=>d);



    //----------------------------------------
    // Year Filter
    //----------------------------------------

    let years = [...new Set(data.map(d=>d.Date.getFullYear()))];

    years.sort();

    years.unshift("All");

    d3.select("#yearFilter")
        .selectAll("option")
        .data(years)
        .enter()
        .append("option")
        .attr("value",d=>d)
        .text(d=>d);



    //----------------------------------------
    // Events
    //----------------------------------------

    d3.select("#storeFilter").on("change",function(){

        currentStore = this.value;

        updateDashboard();

    });


    d3.select("#holidayFilter").on("change",function(){

        currentHoliday = this.value;

        updateDashboard();

    });


    d3.select("#yearFilter").on("change",function(){

        currentYear = this.value;

        updateDashboard();

    });


    d3.select("#resetBtn").on("click",function(){

        currentStore="All";

        currentHoliday="All";

        currentYear="All";

        d3.select("#storeFilter").property("value","All");

        d3.select("#holidayFilter").property("value","All");

        d3.select("#yearFilter").property("value","All");

        updateDashboard();

    });

}



// ==========================================
// Filter Dataset
// ==========================================

function getFilteredData(){

    return allData.filter(function(d){

        let storeOK =
            currentStore==="All" ||
            d.Store==currentStore;

        let holidayOK =
            currentHoliday==="All" ||
            d.Holiday_Flag==currentHoliday;

        let yearOK =
            currentYear==="All" ||
            d.Date.getFullYear()==currentYear;

        return storeOK && holidayOK && yearOK;

    });

}



// ==========================================
// Update Dashboard
// ==========================================

function updateDashboard(){

    let filtered = getFilteredData();

    updateKPIs(filtered);

    drawLineChart(filtered);

    drawBarChart(filtered);

    drawDonutChart(filtered);

    drawScatterChart(filtered);

}



// ==========================================
// KPI Cards
// ==========================================

function updateKPIs(data){

    let totalSales =
        d3.sum(data,d=>d.Weekly_Sales);

    let avgSales =
        d3.mean(data,d=>d.Weekly_Sales);

    let totalStores =
        new Set(data.map(d=>d.Store)).size;

    let holidaySales =
        d3.sum(
            data.filter(d=>d.Holiday_Flag==1),
            d=>d.Weekly_Sales
        );



    d3.select("#totalSales")
        .text("$"+d3.format(",.0f")(totalSales));



    d3.select("#avgSales")
        .text("$"+d3.format(",.0f")(avgSales));



    d3.select("#totalStores")
        .text(totalStores);



    d3.select("#holidaySales")
        .text("$"+d3.format(",.0f")(holidaySales));

}
// ==========================================
// LINE CHART
// Weekly Sales Trend
// ==========================================

function drawLineChart(data){

    d3.select("#lineChart").selectAll("*").remove();

    const svg = d3.select("#lineChart")
        .attr("width", lineWidth)
        .attr("height", lineHeight);

    const margin = {
        top:30,
        right:30,
        bottom:60,
        left:80
    };

    const width = lineWidth - margin.left - margin.right;
    const height = lineHeight - margin.top - margin.bottom;

    const g = svg.append("g")
        .attr("transform",
            `translate(${margin.left},${margin.top})`
        );



    //-------------------------------------
    // Group Weekly Sales by Date
    //-------------------------------------

    let salesByDate = Array.from(

        d3.rollup(

            data,

            v=>d3.sum(v,d=>d.Weekly_Sales),

            d=>d.Date

        ),

        ([date,sales])=>({

            date,

            sales

        })

    );



    salesByDate.sort(
        (a,b)=>a.date-b.date
    );



    //-------------------------------------
    // X Scale
    //-------------------------------------

    const x = d3.scaleTime()

        .domain(

            d3.extent(
                salesByDate,
                d=>d.date
            )

        )

        .range([0,width]);



    //-------------------------------------
    // Y Scale
    //-------------------------------------

    const y = d3.scaleLinear()

        .domain([

            0,

            d3.max(
                salesByDate,
                d=>d.sales
            )

        ])

        .nice()

        .range([height,0]);



    //-------------------------------------
    // X Axis
    //-------------------------------------

    g.append("g")

        .attr("class","axis")

        .attr("transform",
            `translate(0,${height})`
        )

        .call(

            d3.axisBottom(x)

            .ticks(8)

        );



    //-------------------------------------
    // Y Axis
    //-------------------------------------

    g.append("g")

        .attr("class","axis")

        .call(

            d3.axisLeft(y)

            .tickFormat(

                d3.format("$.2s")

            )

        );



    //-------------------------------------
    // Line Generator
    //-------------------------------------

    const line = d3.line()

        .x(d=>x(d.date))

        .y(d=>y(d.sales))

        .curve(

            d3.curveMonotoneX

        );



    //-------------------------------------
    // Draw Line
    //-------------------------------------

    g.append("path")

        .datum(salesByDate)

        .attr("class","line")

        .attr("d",line);



    //-------------------------------------
    // Draw Points
    //-------------------------------------

    g.selectAll("circle")

        .data(salesByDate)

        .enter()

        .append("circle")

        .attr("cx",d=>x(d.date))

        .attr("cy",d=>y(d.sales))

        .attr("r",4)

        .attr("fill","#0d6efd")



        .on("mouseover",function(event,d){

            tooltip

                .style("opacity",1)

                .html(

                    "<b>Date:</b> "

                    + d3.timeFormat("%d %b %Y")(d.date)

                    +

                    "<br><b>Sales:</b> $"

                    +

                    d3.format(",.2f")(d.sales)

                )

                .style("left",

                    (event.pageX+10)+"px"

                )

                .style("top",

                    (event.pageY-30)+"px"

                );



            d3.select(this)

                .attr("r",7)

                .attr("fill","orange");

        })



        .on("mouseout",function(){

            tooltip

                .style("opacity",0);

            d3.select(this)

                .attr("r",4)

                .attr("fill","#0d6efd");

        });



    //-------------------------------------
    // Chart Title
    //-------------------------------------

    g.append("text")

        .attr("x",width/2)

        .attr("y",-10)

        .attr("text-anchor","middle")

        .style("font-size","16px")

        .style("font-weight","bold")

        .text("Weekly Sales Trend");



    //-------------------------------------
    // X Label
    //-------------------------------------

    g.append("text")

        .attr("x",width/2)

        .attr("y",height+45)

        .attr("text-anchor","middle")

        .text("Date");



    //-------------------------------------
    // Y Label
    //-------------------------------------

    g.append("text")

        .attr("transform","rotate(-90)")

        .attr("x",-height/2)

        .attr("y",-55)

        .attr("text-anchor","middle")

        .text("Weekly Sales");

}
// ==========================================
// BAR CHART
// Total Sales by Store
// ==========================================

function drawBarChart(data){

    d3.select("#barChart").selectAll("*").remove();

    const svg = d3.select("#barChart")
        .attr("width", barWidth)
        .attr("height", barHeight);

    const margin = {
        top:30,
        right:30,
        bottom:60,
        left:80
    };

    const width = barWidth - margin.left - margin.right;
    const height = barHeight - margin.top - margin.bottom;

    const g = svg.append("g")
        .attr("transform",
            `translate(${margin.left},${margin.top})`
        );



    //-------------------------------------
    // Total Sales by Store
    //-------------------------------------

    let storeSales = Array.from(

        d3.rollup(

            data,

            v => d3.sum(v,d=>d.Weekly_Sales),

            d => d.Store

        ),

        ([store,sales])=>({

            store,

            sales

        })

    );



    storeSales.sort((a,b)=>a.store-b.store);



    //-------------------------------------
    // Highest Store
    //-------------------------------------

    let maxSales = d3.max(

        storeSales,

        d=>d.sales

    );



    //-------------------------------------
    // X Scale
    //-------------------------------------

    const x = d3.scaleBand()

        .domain(

            storeSales.map(d=>d.store)

        )

        .range([0,width])

        .padding(0.25);



    //-------------------------------------
    // Y Scale
    //-------------------------------------

    const y = d3.scaleLinear()

        .domain([

            0,

            maxSales

        ])

        .nice()

        .range([height,0]);



    //-------------------------------------
    // X Axis
    //-------------------------------------

    g.append("g")

        .attr("class","axis")

        .attr("transform",

            `translate(0,${height})`

        )

        .call(

            d3.axisBottom(x)

        );



    //-------------------------------------
    // Y Axis
    //-------------------------------------

    g.append("g")

        .attr("class","axis")

        .call(

            d3.axisLeft(y)

            .tickFormat(

                d3.format("$.2s")

            )

        );



    //-------------------------------------
    // Bars
    //-------------------------------------

    g.selectAll("rect")

        .data(storeSales)

        .enter()

        .append("rect")

        .attr("x",d=>x(d.store))

        .attr("y",height)

        .attr("width",x.bandwidth())

        .attr("height",0)



        .attr("fill",function(d){

            if(d.sales===maxSales){

                return "#ff9800";

            }

            return "#0d6efd";

        })



        .on("mouseover",function(event,d){

            tooltip

                .style("opacity",1)

                .html(

                    "<b>Store:</b> "

                    + d.store

                    +

                    "<br><b>Total Sales:</b> $"

                    +

                    d3.format(",.2f")(d.sales)

                )

                .style("left",

                    (event.pageX+10)+"px"

                )

                .style("top",

                    (event.pageY-30)+"px"

                );



            d3.select(this)

                .attr("opacity",0.7);

        })



        .on("mouseout",function(){

            tooltip

                .style("opacity",0);

            d3.select(this)

                .attr("opacity",1);

        })



        //---------------------------------
        // Animation
        //---------------------------------

        .transition()

        .duration(1000)

        .attr("y",d=>y(d.sales))

        .attr("height",

            d=>height-y(d.sales)

        );



    //-------------------------------------
    // Value Labels
    //-------------------------------------

    g.selectAll(".value")

        .data(storeSales)

        .enter()

        .append("text")

        .attr("class","value")

        .attr("x",

            d=>x(d.store)+x.bandwidth()/2

        )

        .attr("y",

            d=>y(d.sales)-8

        )

        .attr("text-anchor","middle")

        .style("font-size","10px")

        .text(

            d=>d3.format("$.2s")(d.sales)

        );



    //-------------------------------------
    // Title
    //-------------------------------------

    g.append("text")

        .attr("x",width/2)

        .attr("y",-10)

        .attr("text-anchor","middle")

        .style("font-size","16px")

        .style("font-weight","bold")

        .text("Total Sales by Store");



    //-------------------------------------
    // X Label
    //-------------------------------------

    g.append("text")

        .attr("x",width/2)

        .attr("y",height+45)

        .attr("text-anchor","middle")

        .text("Store");



    //-------------------------------------
    // Y Label
    //-------------------------------------

    g.append("text")

        .attr("transform","rotate(-90)")

        .attr("x",-height/2)

        .attr("y",-55)

        .attr("text-anchor","middle")

        .text("Total Sales");

}
// ==========================================
// DONUT CHART
// Holiday vs Non-Holiday Sales
// ==========================================

function drawDonutChart(data){

    d3.select("#donutChart").selectAll("*").remove();

    const svg = d3.select("#donutChart")
        .attr("width", donutWidth)
        .attr("height", donutHeight);

    const radius = Math.min(donutWidth, donutHeight) / 2 - 40;

    const g = svg.append("g")
        .attr("transform",
            `translate(${donutWidth/2},${donutHeight/2})`
        );



    //---------------------------------------
    // Group Holiday Sales
    //---------------------------------------

    const holidaySales = d3.sum(

        data.filter(d=>d.Holiday_Flag==1),

        d=>d.Weekly_Sales

    );



    const nonHolidaySales = d3.sum(

        data.filter(d=>d.Holiday_Flag==0),

        d=>d.Weekly_Sales

    );



    const chartData = [

        {

            label:"Holiday",

            value:holidaySales

        },

        {

            label:"Non-Holiday",

            value:nonHolidaySales

        }

    ];



    //---------------------------------------
    // Color
    //---------------------------------------

    const color = d3.scaleOrdinal()

        .domain(["Holiday","Non-Holiday"])

        .range([

            "#ff9800",

            "#4e79ff"

        ]);



    //---------------------------------------
    // Pie Generator
    //---------------------------------------

    const pie = d3.pie()

        .value(d=>d.value)

        .sort(null);



    //---------------------------------------
    // Arc
    //---------------------------------------

    const arc = d3.arc()

        .innerRadius(radius*0.55)

        .outerRadius(radius);



    //---------------------------------------
    // Draw Slices
    //---------------------------------------

    g.selectAll("path")

        .data(pie(chartData))

        .enter()

        .append("path")

        .attr("d",arc)

        .attr("fill",

            d=>color(d.data.label)

        )

        .attr("stroke","white")

        .attr("stroke-width",2)



        .on("mouseover",function(event,d){

            let total = holidaySales + nonHolidaySales;

            let percent =

                (d.data.value/total*100).toFixed(2);

            tooltip

                .style("opacity",1)

                .html(

                    "<b>"+d.data.label+"</b>"

                    +

                    "<br>Sales: $"

                    +

                    d3.format(",.2f")(d.data.value)

                    +

                    "<br>Percentage: "

                    +

                    percent+"%"

                )

                .style("left",

                    (event.pageX+10)+"px"

                )

                .style("top",

                    (event.pageY-30)+"px"

                );



            d3.select(this)

                .transition()

                .duration(200)

                .attr("transform",function(){

                    const c = arc.centroid(d);

                    return `translate(${c[0]*0.08},${c[1]*0.08})`;

                });

        })



        .on("mouseout",function(){

            tooltip.style("opacity",0);

            d3.select(this)

                .transition()

                .duration(200)

                .attr("transform","translate(0,0)");

        });



    //---------------------------------------
    // Percentage Labels
    //---------------------------------------

    g.selectAll(".percent")

        .data(pie(chartData))

        .enter()

        .append("text")

        .attr("transform",

            d=>`translate(${arc.centroid(d)})`

        )

        .attr("text-anchor","middle")

        .style("fill","white")

        .style("font-weight","bold")

        .text(function(d){

            let total = holidaySales + nonHolidaySales;

            return ((d.data.value/total)*100).toFixed(1)+"%";

        });



    //---------------------------------------
    // Center Text
    //---------------------------------------

    g.append("text")

        .attr("text-anchor","middle")

        .attr("dy","-5")

        .style("font-size","18px")

        .style("font-weight","bold")

        .text("Sales");



    g.append("text")

        .attr("text-anchor","middle")

        .attr("dy","18")

        .style("font-size","12px")

        .text("Holiday Comparison");



    //---------------------------------------
    // Legend
    //---------------------------------------

    const legend = svg.append("g")

        .attr("transform","translate(20,20)");



    chartData.forEach(function(d,i){

        const row = legend.append("g")

            .attr("transform",

                `translate(0,${i*25})`

            );



        row.append("rect")

            .attr("width",15)

            .attr("height",15)

            .attr("fill",

                color(d.label)

            );



        row.append("text")

            .attr("x",22)

            .attr("y",12)

            .text(d.label);

    });

}
// ==========================================
// SCATTER PLOT
// Fuel Price vs Weekly Sales
// ==========================================

function drawScatterChart(data){

    d3.select("#scatterChart").selectAll("*").remove();

    const svg = d3.select("#scatterChart")
        .attr("width", scatterWidth)
        .attr("height", scatterHeight);

    const margin = {
        top:30,
        right:30,
        bottom:60,
        left:80
    };

    const width = scatterWidth - margin.left - margin.right;
    const height = scatterHeight - margin.top - margin.bottom;

    const g = svg.append("g")
        .attr("transform",
            `translate(${margin.left},${margin.top})`
        );



    //----------------------------------------
    // X Scale
    //----------------------------------------

    const x = d3.scaleLinear()

        .domain(

            d3.extent(data,d=>d.Fuel_Price)

        )

        .nice()

        .range([0,width]);



    //----------------------------------------
    // Y Scale
    //----------------------------------------

    const y = d3.scaleLinear()

        .domain([

            0,

            d3.max(data,d=>d.Weekly_Sales)

        ])

        .nice()

        .range([height,0]);



    //----------------------------------------
    // X Axis
    //----------------------------------------

    g.append("g")

        .attr("class","axis")

        .attr("transform",

            `translate(0,${height})`

        )

        .call(

            d3.axisBottom(x)

        );



    //----------------------------------------
    // Y Axis
    //----------------------------------------

    g.append("g")

        .attr("class","axis")

        .call(

            d3.axisLeft(y)

            .tickFormat(

                d3.format("$.2s")

            )

        );



    //----------------------------------------
    // Grid Lines
    //----------------------------------------

    g.append("g")

        .attr("opacity",0.2)

        .call(

            d3.axisLeft(y)

            .tickSize(-width)

            .tickFormat("")

        );



    //----------------------------------------
    // Draw Circles
    //----------------------------------------

    g.selectAll("circle")

        .data(data)

        .enter()

        .append("circle")

        .attr("cx",

            d=>x(d.Fuel_Price)

        )

        .attr("cy",

            d=>y(d.Weekly_Sales)

        )

        .attr("r",5)

        .attr("fill",function(d){

            if(d.Holiday_Flag==1){

                return "#ff9800";

            }

            return "#0d6efd";

        })

        .attr("opacity",0.75)



        //----------------------------------------
        // Tooltip
        //----------------------------------------

        .on("mouseover",function(event,d){

            tooltip

                .style("opacity",1)

                .html(

                    "<b>Store:</b> "

                    + d.Store

                    +

                    "<br><b>Fuel Price:</b> "

                    + d.Fuel_Price.toFixed(2)

                    +

                    "<br><b>Weekly Sales:</b> $"

                    +

                    d3.format(",.2f")(d.Weekly_Sales)

                    +

                    "<br><b>Holiday:</b> "

                    +

                    (d.Holiday_Flag==1 ? "Yes":"No")

                )

                .style("left",

                    (event.pageX+10)+"px"

                )

                .style("top",

                    (event.pageY-30)+"px"

                );



            d3.select(this)

                .transition()

                .duration(200)

                .attr("r",8);

        })



        .on("mouseout",function(){

            tooltip.style("opacity",0);

            d3.select(this)

                .transition()

                .duration(200)

                .attr("r",5);

        });



    //----------------------------------------
    // Chart Title
    //----------------------------------------

    g.append("text")

        .attr("x",width/2)

        .attr("y",-10)

        .attr("text-anchor","middle")

        .style("font-size","16px")

        .style("font-weight","bold")

        .text("Fuel Price vs Weekly Sales");



    //----------------------------------------
    // X Label
    //----------------------------------------

    g.append("text")

        .attr("x",width/2)

        .attr("y",height+45)

        .attr("text-anchor","middle")

        .text("Fuel Price");



    //----------------------------------------
    // Y Label
    //----------------------------------------

    g.append("text")

        .attr("transform","rotate(-90)")

        .attr("x",-height/2)

        .attr("y",-55)

        .attr("text-anchor","middle")

        .text("Weekly Sales");



    //----------------------------------------
    // Legend
    //----------------------------------------

    const legend = svg.append("g")

        .attr("transform","translate(20,20)");



    legend.append("circle")

        .attr("cx",0)

        .attr("cy",0)

        .attr("r",6)

        .attr("fill","#ff9800");



    legend.append("text")

        .attr("x",15)

        .attr("y",5)

        .text("Holiday");



    legend.append("circle")

        .attr("cx",0)

        .attr("cy",25)

        .attr("r",6)

        .attr("fill","#0d6efd");



    legend.append("text")

        .attr("x",15)

        .attr("y",30)

        .text("Non-Holiday");

}