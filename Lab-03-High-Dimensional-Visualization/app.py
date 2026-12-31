import streamlit as st
import pandas as pd
import altair as alt
import seaborn as sns
import plotly.express as px

# ==========================================================
# TITLE
# ==========================================================
st.title("High-Dimensional Data Visualization")

st.sidebar.title("Navigation")

# ==========================================================
# FILE UPLOAD
# ==========================================================
uploaded_file = st.file_uploader("Upload your CSV file (optional)", type=["csv"])

if uploaded_file is not None:
    df = pd.read_csv(uploaded_file, encoding="cp1252")
    st.success("Custom dataset loaded successfully!")
else:
    df = sns.load_dataset("tips")
    st.info("Using default Tips dataset")

st.write("Preview of dataset:")
st.write(df.head())

# ==========================================================
# SIDEBAR MENU
# ==========================================================
section = st.sidebar.selectbox(
    "Choose a visualization",
    [
        "2.1 Mosaic Plot",
        "2.2 Trellis Display",
        "2.3 Heatmap",
        "2.4 Multivariate Scatter Plot",
        "2.5 Parallel Coordinate Plot",
        "2.6 Grand Tour (3D Scatter)",
        "2.7 Box Plot (NEW)"
    ]
)

# ==========================================================
# 2.1 MOSAIC PLOT
# ==========================================================
if section == "2.1 Mosaic Plot":

    st.header("Mosaic Plot")

    if 'day' in df.columns and 'sex' in df.columns:

        mosaic_data = df.groupby(['day', 'sex'])['total_bill'].sum().reset_index()

        chart = alt.Chart(mosaic_data).mark_bar().encode(
            x='day:N',
            y=alt.Y('total_bill:Q', stack='normalize'),
            color='sex:N',
            tooltip=['day', 'sex', 'total_bill']
        ).properties(
            title="Mosaic Plot"
        )

        st.altair_chart(chart, use_container_width=True)

    else:
        st.error("Dataset must contain 'day', 'sex', 'total_bill' columns")

# ==========================================================
# 2.2 TRELLIS DISPLAY
# ==========================================================
elif section == "2.2 Trellis Display":

    st.header("Trellis Display")

    if 'day' in df.columns:

        chart = alt.Chart(df).mark_circle(size=60).encode(
            x='total_bill',
            y='tip',
            color='sex'
        ).facet(
            column='day'
        ).properties(
            title="Trellis Plot"
        )

        st.altair_chart(chart, use_container_width=True)

    else:
        st.error("Missing required columns")

# ==========================================================
# 2.3 HEATMAP
# ==========================================================
elif section == "2.3 Heatmap":

    st.header("Heatmap")

    if 'day' in df.columns and 'time' in df.columns:

        heat_data = df.groupby(['day', 'time'])['total_bill'].mean().reset_index()

        chart = alt.Chart(heat_data).mark_rect().encode(
            x='day:N',
            y='time:N',
            color='total_bill:Q',
            tooltip=['day', 'time', 'total_bill']
        ).properties(
            title="Heatmap"
        )

        st.altair_chart(chart, use_container_width=True)

    else:
        st.error("Dataset must contain 'day' and 'time' columns")

# ==========================================================
# 2.4 MULTIVARIATE SCATTER
# ==========================================================
elif section == "2.4 Multivariate Scatter Plot":

    st.header("Multivariate Scatter Plot")

    if 'total_bill' in df.columns:

        chart = alt.Chart(df).mark_point().encode(
            x='total_bill',
            y='tip',
            color='sex',
            size='size',
            shape='smoker',
            tooltip=['total_bill', 'tip', 'sex', 'size', 'smoker']
        ).properties(
            title="Multivariate Scatter Plot"
        )

        st.altair_chart(chart, use_container_width=True)

    else:
        st.error("Required numeric columns not found")

# ==========================================================
# 2.5 PARALLEL COORDINATES
# ==========================================================
elif section == "2.5 Parallel Coordinate Plot":

    st.header("Parallel Coordinate Plot")

    if 'day' in df.columns:

        df['day_num'] = df['day'].map({'Thur':0,'Fri':1,'Sat':2,'Sun':3})

        fig = px.parallel_coordinates(
            df,
            dimensions=['total_bill', 'tip', 'size'],
            color='day_num',
            color_continuous_scale=px.colors.sequential.Viridis,
            title="Parallel Coordinates"
        )

        st.plotly_chart(fig, use_container_width=True)

    else:
        st.error("Missing 'day' column")

# ==========================================================
# 2.6 3D SCATTER
# ==========================================================
elif section == "2.6 Grand Tour (3D Scatter)":

    st.header("3D Scatter Plot")

    if 'total_bill' in df.columns:

        fig = px.scatter_3d(
            df,
            x='total_bill',
            y='tip',
            z='size',
            color='day',
            symbol='sex',
            size='tip',
            title="3D Scatter Plot"
        )

        st.plotly_chart(fig, use_container_width=True)

    else:
        st.error("Required columns not found")

# ==========================================================
# 2.7 BOX PLOT (NEW)
# ==========================================================
elif section == "2.7 Box Plot (NEW)":

    st.header("Box Plot")

    if 'total_bill' in df.columns:

        fig = px.box(
            df,
            x='day',
            y='total_bill',
            color='sex',
            title="Box Plot: Total Bill by Day"
        )

        st.plotly_chart(fig, use_container_width=True)

    else:
        st.error("Missing required columns")