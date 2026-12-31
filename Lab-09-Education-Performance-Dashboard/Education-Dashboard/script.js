// ===============================================
// Student Academic Performance Dashboard
// D3.js v7
// ===============================================

// Dashboard State
let rawData = [];
let filteredData = [];

// ===============================================
// Load Dataset
// ===============================================

d3.csv("Student_Performance_Dataset.csv").then(data => {

    // ----------------------------
    // Data Cleaning
    // ----------------------------

    data.forEach((d, index) => {

        d.Student_ID = d.Student_ID;

        d.Age = +d.Age;

        d.Study_Hours_Per_Day = +d.Study_Hours_Per_Day;

        d.Attendance_Percentage = +d.Attendance_Percentage;

        d.Math_Score = +d.Math_Score;

        d.Science_Score = +d.Science_Score;

        d.English_Score = +d.English_Score;

        d.Previous_Year_Score = +d.Previous_Year_Score;

        d.Final_Percentage = +d.Final_Percentage;

        // ---------------------------------
        // Calculated Attributes
        // ---------------------------------

        d.Average_Subject_Score =
            (
                d.Math_Score +
                d.Science_Score +
                d.English_Score
            ) / 3;

        d.Score_Improvement =
            d.Final_Percentage -
            d.Previous_Year_Score;

        // Risk Level

        if (
            d.Attendance_Percentage < 70 ||
            d.Final_Percentage < 50
        ) {

            d.Risk_Level = "High";

        } else if (
            d.Attendance_Percentage < 85
        ) {

            d.Risk_Level = "Medium";

        } else {

            d.Risk_Level = "Low";

        }

        // Attendance Category

        if (d.Attendance_Percentage < 70) {

            d.Attendance_Category = "Low";

        } else if (d.Attendance_Percentage < 85) {

            d.Attendance_Category = "Medium";

        } else {

            d.Attendance_Category = "High";

        }

        // ----------------------------
        // Engineered Time Attributes
        // ----------------------------

        const years = [2022, 2023, 2024, 2025];

        d.Academic_Year =
            years[index % 4];

        d.Semester =
            (index % 2 === 0)
                ? "Semester 1"
                : "Semester 2";

    });

    rawData = data;

    filteredData = data;

    // Build Dashboard

    populateFilters();

    updateKPIs();

    drawBarChart();

    drawLineChart();

    drawScatterPlot();

    drawHistogram();

    drawHeatmap();

    drawTreemap();

    drawBoxPlot();

    updateStudentTable();

    updateWarning();

    document.getElementById("lastUpdate").innerHTML =
        new Date().toLocaleDateString();

});

// ===============================================
// Populate Filters
// ===============================================

function uniqueValues(column) {

    return [...new Set(rawData.map(d => d[column]))];

}

function populateFilters() {

    createFilter("genderFilter", "Gender");

    createFilter("classFilter", "Class");

    createFilter("performanceFilter", "Performance_Level");

    createFilter("internetFilter", "Internet_Access");

}

function createFilter(id, column) {

    const select =
        document.getElementById(id);

    uniqueValues(column).forEach(value => {

        const option =
            document.createElement("option");

        option.value = value;

        option.text = value;

        select.appendChild(option);

    });

}

// ===============================================
// KPI Cards
// ===============================================

function updateKPIs() {

    d3.select("#totalStudents")
        .text(filteredData.length);

    d3.select("#avgFinal")
        .text(
            d3.mean(
                filteredData,
                d => d.Final_Percentage
            ).toFixed(1) + "%"
        );

    const pass =
        filteredData.filter(
            d => d.Pass_Fail === "Pass"
        ).length;

    d3.select("#passRate")
        .text(
            (
                pass /
                filteredData.length *
                100
            ).toFixed(1) + "%"
        );

    d3.select("#attendance")
        .text(
            d3.mean(
                filteredData,
                d => d.Attendance_Percentage
            ).toFixed(1) + "%"
        );

}

function updateWarning(){

    const highRisk =
        filteredData.filter(
            d => d.Risk_Level==="High"
        ).length;

    const rate =
        (
            highRisk/
            filteredData.length*100
        ).toFixed(1);

    d3.select("#warningCard")
      .html(
        "⚠ "+rate+
        "% of students are classified as High Risk."
      );

}

// ===============================================
// BAR CHART
// Average Final Percentage by Class
// ===============================================

function drawBarChart() {

    d3.select("#barChart").selectAll("*").remove();

    const margin = {top:20,right:20,bottom:50,left:60},
          width = 550 - margin.left - margin.right,
          height = 350 - margin.top - margin.bottom;

    const svg = d3.select("#barChart")
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .append("g")
        .attr("transform",
            `translate(${margin.left},${margin.top})`);

    const summary = d3.rollups(
        filteredData,
        v => d3.mean(v, d => d.Final_Percentage),
        d => d.Class
    );

    summary.sort((a,b)=>b[1]-a[1]);

    const x = d3.scaleBand()
        .domain(summary.map(d=>d[0]))
        .range([0,width])
        .padding(0.3);

    const y = d3.scaleLinear()
        .domain([0,100])
        .range([height,0]);

    svg.append("g")
        .attr("transform",`translate(0,${height})`)
        .call(d3.axisBottom(x));

    svg.append("g")
        .call(d3.axisLeft(y));

    svg.selectAll("rect")
        .data(summary)
        .enter()
        .append("rect")
        .attr("x",d=>x(d[0]))
        .attr("y",d=>y(d[1]))
        .attr("width",x.bandwidth())
        .attr("height",d=>height-y(d[1]))
        .attr("fill","#2563EB")
        .on("mouseover",function(){
            d3.select(this).attr("fill","#1E3A8A");
        })
        .on("mouseout",function(){
            d3.select(this).attr("fill","#2563EB");
        });

}

// ===============================================
// LINE CHART
// ===============================================

function drawLineChart(){

    d3.select("#lineChart").selectAll("*").remove();

    const margin={top:20,right:30,bottom:50,left:60},
          width=550-margin.left-margin.right,
          height=350-margin.top-margin.bottom;

    const svg=d3.select("#lineChart")
        .append("svg")
        .attr("width",width+margin.left+margin.right)
        .attr("height",height+margin.top+margin.bottom)
        .append("g")
        .attr("transform",
        `translate(${margin.left},${margin.top})`);

    const summary=d3.rollups(

        filteredData,

        v=>d3.mean(v,d=>d.Final_Percentage),

        d=>d.Academic_Year

    );

    summary.sort((a,b)=>a[0]-b[0]);

    const x=d3.scalePoint()

        .domain(summary.map(d=>d[0]))

        .range([0,width]);

    const y=d3.scaleLinear()

        .domain([0,100])

        .range([height,0]);

    svg.append("g")
        .attr("transform",
        `translate(0,${height})`)
        .call(d3.axisBottom(x));

    svg.append("g")
        .call(d3.axisLeft(y));

    const line=d3.line()

        .x(d=>x(d[0]))

        .y(d=>y(d[1]));

    svg.append("path")

        .datum(summary)

        .attr("fill","none")

        .attr("stroke","#10B981")

        .attr("stroke-width",3)

        .attr("d",line);

    svg.selectAll("circle")

        .data(summary)

        .enter()

        .append("circle")

        .attr("cx",d=>x(d[0]))

        .attr("cy",d=>y(d[1]))

        .attr("r",6)

        .attr("fill","#10B981");

}

// ===============================================
// SCATTER PLOT
// ===============================================

function drawScatterPlot(){

    d3.select("#scatterPlot").selectAll("*").remove();

    const margin={top:20,right:20,bottom:50,left:60},
          width=550-margin.left-margin.right,
          height=350-margin.top-margin.bottom;

    const svg=d3.select("#scatterPlot")

        .append("svg")

        .attr("width",width+margin.left+margin.right)

        .attr("height",height+margin.top+margin.bottom)

        .append("g")

        .attr("transform",
        `translate(${margin.left},${margin.top})`);

    const x=d3.scaleLinear()

        .domain(d3.extent(filteredData,d=>d.Study_Hours_Per_Day))

        .range([0,width]);

    const y=d3.scaleLinear()

        .domain([0,100])

        .range([height,0]);

    svg.append("g")
        .attr("transform",
        `translate(0,${height})`)
        .call(d3.axisBottom(x));

    svg.append("g")
        .call(d3.axisLeft(y));

    svg.selectAll("circle")

        .data(filteredData)

        .enter()

        .append("circle")

        .attr("cx",d=>x(d.Study_Hours_Per_Day))

        .attr("cy",d=>y(d.Final_Percentage))

        .attr("r",4)

        .attr("fill","#EF4444")

        .attr("opacity",0.7);

}

// ===============================================
// HISTOGRAM
// ===============================================

function drawHistogram(){

    // To be added next with interactive bins,
    // tooltips, and filtering.

}

function drawHeatmap(){

    // Will use Attendance Category × Performance Level

}

function drawTreemap(){

    // Class → Performance Level

}

function drawBoxPlot(){

    // Final Percentage grouped by Gender

}