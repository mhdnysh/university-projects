import streamlit as st
import pandas as pd
import altair as alt
from pathlib import Path

# --------------------------------------------------
# Page setup
# --------------------------------------------------
st.set_page_config(
    page_title="SDG Interactive Dashboard",
    layout="wide"
)
st.title("UN Sustainable Development Goals Dashboard")
st.write(
    "This dashboard explores Sustainable Development Goal performance across countries, "
    "regions, and years using the Sustainable Development Report dataset."
)

# --------------------------------------------------
# Load dataset
# --------------------------------------------------
uploaded_file = st.sidebar.file_uploader("Upload SDG CSV file", type=["csv"])
if uploaded_file is not None:
    df = pd.read_csv(uploaded_file)
else:
    default_file = Path("sdg_index_2000-2022.csv")
    if default_file.exists():
        df = pd.read_csv(default_file)
    else:
        st.warning("Please upload the SDG CSV file using the sidebar.")
        st.stop()

# --------------------------------------------------
# Clean column names
# --------------------------------------------------
df.columns = (
    df.columns
    .str.strip()
    .str.lower()
    .str.replace(" ", "_")
    .str.replace("-", "_")
)

# --------------------------------------------------
# Check required columns
# --------------------------------------------------
required_columns = [
    "country_code",
    "country",
    "year",
    "sdg_index_score",
    "goal_1_score",
    "goal_2_score",
    "goal_3_score",
    "goal_4_score",
    "goal_5_score",
    "goal_6_score",
    "goal_7_score",
    "goal_8_score",
    "goal_9_score",
    "goal_10_score",
    "goal_11_score",
    "goal_12_score",
    "goal_13_score",
    "goal_14_score",
    "goal_15_score",
    "goal_16_score",
    "goal_17_score"
]
missing_columns = [col for col in required_columns if col not in df.columns]
if missing_columns:
    st.error("The dataset is missing some required columns.")
    st.write("Missing columns:", missing_columns)
    st.write("Detected columns:", list(df.columns))
    st.stop()

# --------------------------------------------------
# Create region column manually using country_code
# --------------------------------------------------
africa = [
    "DZA", "AGO", "BEN", "BWA", "BFA", "BDI", "CPV", "CMR", "CAF", "TCD",
    "COM", "COG", "COD", "CIV", "DJI", "EGY", "GNQ", "ERI", "SWZ", "ETH",
    "GAB", "GMB", "GHA", "GIN", "GNB", "KEN", "LSO", "LBR", "LBY", "MDG",
    "MWI", "MLI", "MRT", "MUS", "MAR", "MOZ", "NAM", "NER", "NGA", "RWA",
    "STP", "SEN", "SYC", "SLE", "SOM", "ZAF", "SSD", "SDN", "TZA", "TGO",
    "TUN", "UGA", "ZMB", "ZWE"
]
americas = [
    "ATG", "ARG", "BHS", "BRB", "BLZ", "BOL", "BRA", "CAN", "CHL", "COL",
    "CRI", "CUB", "DMA", "DOM", "ECU", "SLV", "GRD", "GTM", "GUY", "HTI",
    "HND", "JAM", "MEX", "NIC", "PAN", "PRY", "PER", "KNA", "LCA", "VCT",
    "SUR", "TTO", "USA", "URY", "VEN"
]
asia = [
    "AFG", "ARM", "AZE", "BHR", "BGD", "BTN", "BRN", "KHM", "CHN", "CYP",
    "GEO", "IND", "IDN", "IRN", "IRQ", "ISR", "JPN", "JOR", "KAZ", "KWT",
    "KGZ", "LAO", "LBN", "MYS", "MDV", "MNG", "MMR", "NPL", "PRK", "OMN",
    "PAK", "PSE", "PHL", "QAT", "SAU", "SGP", "KOR", "LKA", "SYR", "TJK",
    "THA", "TLS", "TUR", "TKM", "ARE", "UZB", "VNM", "YEM"
]
europe = [
    "ALB", "AND", "AUT", "BLR", "BEL", "BIH", "BGR", "HRV", "CZE", "DNK",
    "EST", "FIN", "FRA", "DEU", "GRC", "HUN", "ISL", "IRL", "ITA", "LVA",
    "LIE", "LTU", "LUX", "MLT", "MDA", "MCO", "MNE", "NLD", "MKD", "NOR",
    "POL", "PRT", "ROU", "RUS", "SMR", "SRB", "SVK", "SVN", "ESP", "SWE",
    "CHE", "UKR", "GBR"
]
oceania = [
    "AUS", "FJI", "KIR", "MHL", "FSM", "NRU", "NZL", "PLW", "PNG", "WSM",
    "SLB", "TON", "TUV", "VUT"
]

def assign_region(code):
    code = str(code).upper()
    if code in africa:
        return "Africa"
    elif code in americas:
        return "Americas"
    elif code in asia:
        return "Asia"
    elif code in europe:
        return "Europe"
    elif code in oceania:
        return "Oceania"
    else:
        return "Other"

df["region"] = df["country_code"].apply(assign_region)

# --------------------------------------------------
# Convert numeric columns
# --------------------------------------------------
numeric_columns = [
    "year",
    "sdg_index_score",
    "goal_1_score",
    "goal_2_score",
    "goal_3_score",
    "goal_4_score",
    "goal_5_score",
    "goal_6_score",
    "goal_7_score",
    "goal_8_score",
    "goal_9_score",
    "goal_10_score",
    "goal_11_score",
    "goal_12_score",
    "goal_13_score",
    "goal_14_score",
    "goal_15_score",
    "goal_16_score",
    "goal_17_score"
]
for col in numeric_columns:
    df[col] = pd.to_numeric(df[col], errors="coerce")

df = df.dropna(subset=["country", "year", "sdg_index_score", "region"])

# --------------------------------------------------
# Helper function
# --------------------------------------------------
def pretty_name(column_name):
    names = {
        "sdg_index_score": "SDG Index Score",
        "goal_1_score": "SDG 1: No Poverty",
        "goal_2_score": "SDG 2: Zero Hunger",
        "goal_3_score": "SDG 3: Good Health and Well-being",
        "goal_4_score": "SDG 4: Quality Education",
        "goal_5_score": "SDG 5: Gender Equality",
        "goal_6_score": "SDG 6: Clean Water and Sanitation",
        "goal_7_score": "SDG 7: Affordable and Clean Energy",
        "goal_8_score": "SDG 8: Decent Work and Economic Growth",
        "goal_9_score": "SDG 9: Industry, Innovation and Infrastructure",
        "goal_10_score": "SDG 10: Reduced Inequalities",
        "goal_11_score": "SDG 11: Sustainable Cities and Communities",
        "goal_12_score": "SDG 12: Responsible Consumption and Production",
        "goal_13_score": "SDG 13: Climate Action",
        "goal_14_score": "SDG 14: Life Below Water",
        "goal_15_score": "SDG 15: Life on Land",
        "goal_16_score": "SDG 16: Peace, Justice and Strong Institutions",
        "goal_17_score": "SDG 17: Partnerships for the Goals"
    }
    return names.get(column_name, column_name.replace("_", " ").title())

# --------------------------------------------------
# Sidebar controls
# --------------------------------------------------
st.sidebar.header("Dashboard Controls")
years = sorted(df["year"].dropna().unique())
selected_year = st.sidebar.selectbox(
    "Select year",
    years,
    index=len(years) - 1
)

indicator_options = [
    "sdg_index_score",
    "goal_1_score",
    "goal_2_score",
    "goal_3_score",
    "goal_4_score",
    "goal_5_score",
    "goal_6_score",
    "goal_7_score",
    "goal_8_score",
    "goal_9_score",
    "goal_10_score",
    "goal_11_score",
    "goal_12_score",
    "goal_13_score",
    "goal_14_score",
    "goal_15_score",
    "goal_16_score",
    "goal_17_score"
]

x_indicator = st.sidebar.selectbox(
    "Select X-axis indicator",
    indicator_options,
    index=indicator_options.index("goal_8_score"),
    format_func=pretty_name
)

y_indicator = st.sidebar.selectbox(
    "Select Y-axis indicator",
    indicator_options,
    index=indicator_options.index("sdg_index_score"),
    format_func=pretty_name
)

selected_year_df = df[df["year"] == selected_year].dropna(
    subset=["country", "region", x_indicator, y_indicator, "sdg_index_score"]
)

if selected_year_df.empty:
    st.warning("No data available for the selected year.")
    st.stop()

# --------------------------------------------------
# Dataset preview
# --------------------------------------------------
with st.expander("View Dataset Preview"):
    st.write(selected_year_df.head())
    st.write("Rows:", selected_year_df.shape[0])
    st.write("Columns:", selected_year_df.shape[1])

# --------------------------------------------------
# 1. Exploratory Graphics
# --------------------------------------------------
st.header("1. Exploratory Graphics: Interactive Scatter Plot")

scatter_plot = alt.Chart(selected_year_df).mark_circle(size=80).encode(
    x=alt.X(
        f"{x_indicator}:Q",
        title=pretty_name(x_indicator)
    ),
    y=alt.Y(
        f"{y_indicator}:Q",
        title=pretty_name(y_indicator)
    ),
    color=alt.Color(
        "region:N",
        title="Region"
    ),
    tooltip=[
        alt.Tooltip("country:N", title="Country"),
        alt.Tooltip("region:N", title="Region"),
        alt.Tooltip("sdg_index_score:Q", title="SDG Index Score", format=".2f"),
        alt.Tooltip(f"{x_indicator}:Q", title=pretty_name(x_indicator), format=".2f"),
        alt.Tooltip(f"{y_indicator}:Q", title=pretty_name(y_indicator), format=".2f")
    ]
).properties(
    height=450,
    title=f"{pretty_name(x_indicator)} vs {pretty_name(y_indicator)} in {int(selected_year)}"
).interactive()

st.altair_chart(scatter_plot, use_container_width=True)

correlation = selected_year_df[[x_indicator, y_indicator]].corr().iloc[0, 1]
st.write(
    f"The scatter plot shows the relationship between **{pretty_name(x_indicator)}** and "
    f"**{pretty_name(y_indicator)}** in **{int(selected_year)}**. Countries with higher values in "
    f"**{pretty_name(x_indicator)}** generally tend to have stronger overall SDG performance. "
    f"The correlation value is **{correlation:.2f}**, which indicates the strength of the relationship "
    "between the two selected indicators."
)

# --------------------------------------------------
# 2. Presentation Graphics
# --------------------------------------------------
st.header("2. Presentation Graphics: Static Bar Chart")

region_average = (
    selected_year_df
    .groupby("region", as_index=False)["sdg_index_score"]
    .mean()
    .sort_values("sdg_index_score", ascending=False)
)

bar_chart = alt.Chart(region_average).mark_bar().encode(
    x=alt.X(
        "sdg_index_score:Q",
        title="Average SDG Index Score"
    ),
    y=alt.Y(
        "region:N",
        sort="-x",
        title="Region"
    ),
    tooltip=[
        alt.Tooltip("region:N", title="Region"),
        alt.Tooltip("sdg_index_score:Q", title="Average SDG Index Score", format=".2f")
    ]
).properties(
    height=400,
    title=f"Average SDG Index Score by Region in {int(selected_year)}"
)

st.altair_chart(bar_chart, use_container_width=True)

top_region = region_average.iloc[0]
bottom_region = region_average.iloc[-1]
st.write(
    f"The bar chart shows that **{top_region['region']}** has the highest average SDG Index Score "
    f"in **{int(selected_year)}**, with an average score of **{top_region['sdg_index_score']:.2f}**. "
    f"Meanwhile, **{bottom_region['region']}** has the lowest average score, with "
    f"**{bottom_region['sdg_index_score']:.2f}**. This shows that SDG performance differs across regions."
)

# --------------------------------------------------
# 3. Linked Highlighting
# --------------------------------------------------
st.header("3. Linked Highlighting: Region Bar Chart and Scatter Plot")

region_selection = alt.selection_point(
    fields=["region"],
    on="mouseover",
    clear="mouseout"
)

linked_bar = alt.Chart(region_average).mark_bar().encode(
    x=alt.X(
        "sdg_index_score:Q",
        title="Average SDG Index Score"
    ),
    y=alt.Y(
        "region:N",
        sort="-x",
        title="Region"
    ),
    color=alt.condition(
        region_selection,
        alt.Color("region:N", legend=None),
        alt.value("lightgray")
    ),
    tooltip=[
        alt.Tooltip("region:N", title="Region"),
        alt.Tooltip("sdg_index_score:Q", title="Average SDG Index Score", format=".2f")
    ]
).add_params(
    region_selection
).properties(
    width=350,
    height=420,
    title="Hover Over a Region"
)

linked_scatter = alt.Chart(selected_year_df).mark_circle(size=80).encode(
    x=alt.X(
        f"{x_indicator}:Q",
        title=pretty_name(x_indicator)
    ),
    y=alt.Y(
        f"{y_indicator}:Q",
        title=pretty_name(y_indicator)
    ),
    color=alt.condition(
        region_selection,
        alt.Color("region:N", legend=None),
        alt.value("lightgray")
    ),
    opacity=alt.condition(
        region_selection,
        alt.value(1.0),
        alt.value(0.2)
    ),
    tooltip=[
        alt.Tooltip("country:N", title="Country"),
        alt.Tooltip("region:N", title="Region"),
        alt.Tooltip("sdg_index_score:Q", title="SDG Index Score", format=".2f"),
        alt.Tooltip(f"{x_indicator}:Q", title=pretty_name(x_indicator), format=".2f"),
        alt.Tooltip(f"{y_indicator}:Q", title=pretty_name(y_indicator), format=".2f")
    ]
).properties(
    width=600,
    height=420,
    title="Countries Highlighted by Region"
)

st.altair_chart(linked_bar | linked_scatter, use_container_width=True)

st.write(
    "Linked highlighting helps connect regional performance with individual country performance. "
    "When the user hovers over a region in the bar chart, countries from the same region are highlighted "
    "in the scatter plot. This helps reveal whether a region’s average score is consistent across many countries "
    "or influenced by only a few countries with very high or very low scores."
)

# --------------------------------------------------
# 4. SDG Reflection
# --------------------------------------------------
st.header("4. SDG Reflection: Progress of One SDG Goal Across Regions Over Time")

sdg_goal_options = [
    "goal_1_score",
    "goal_2_score",
    "goal_3_score",
    "goal_4_score",
    "goal_5_score",
    "goal_6_score",
    "goal_7_score",
    "goal_8_score",
    "goal_9_score",
    "goal_10_score",
    "goal_11_score",
    "goal_12_score",
    "goal_13_score",
    "goal_14_score",
    "goal_15_score",
    "goal_16_score",
    "goal_17_score"
]

selected_goal = st.selectbox(
    "Select one SDG goal",
    sdg_goal_options,
    index=sdg_goal_options.index("goal_4_score"),
    format_func=pretty_name
)

goal_progress = (
    df
    .dropna(subset=["year", "region", selected_goal])
    .groupby(["year", "region"], as_index=False)[selected_goal]
    .mean()
)

line_chart = alt.Chart(goal_progress).mark_line(point=True).encode(
    x=alt.X(
        "year:O",
        title="Year"
    ),
    y=alt.Y(
        f"{selected_goal}:Q",
        title=f"Average {pretty_name(selected_goal)} Score"
    ),
    color=alt.Color(
        "region:N",
        title="Region"
    ),
    tooltip=[
        alt.Tooltip("year:O", title="Year"),
        alt.Tooltip("region:N", title="Region"),
        alt.Tooltip(f"{selected_goal}:Q", title="Average Score", format=".2f")
    ]
).properties(
    height=450,
    title=f"Regional Progress Over Time: {pretty_name(selected_goal)}"
)

st.altair_chart(line_chart, use_container_width=True)

st.subheader("Reflection")
st.write(
    f"This visualization focuses on **{pretty_name(selected_goal)}**. Tracking this SDG across regions is important "
    "because it shows whether development progress is improving equally around the world or whether some regions are "
    "being left behind. The line chart helps compare changes over time, making it easier to identify regions with strong, "
    "stable, or weak progress. For example, if SDG 4 Quality Education is selected, higher scores may suggest better access "
    "to learning opportunities, stronger education systems, and better preparation for future employment. However, lower "
    "scores may indicate challenges such as limited school access, unequal learning quality, or lack of educational resources. "
    "This is important because education affects many other development areas, including poverty reduction, health awareness, "
    "employment, and social equality. By comparing regions, governments and organizations can identify where support is most "
    "needed and design better policies. Therefore, SDG visualizations are useful not only for showing data, but also for helping "
    "people understand real-world development problems and make better decisions."
)