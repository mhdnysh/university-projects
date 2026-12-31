import numpy as np
import pandas as pd
import geopandas as gpd
import streamlit as st
import folium
from streamlit_folium import folium_static


def generate_gdp_data():

    states = [
        "Johor",
        "Kedah",
        "Kelantan",
        "Melaka",
        "Negeri Sembilan",
        "Pahang",
        "Pulau Pinang",
        "Perak",
        "Perlis",
        "Sabah",
        "Sarawak",
        "Selangor",
        "Terengganu",
        "Kuala Lumpur",
        "Labuan",
        "Putrajaya"
    ]

    gdp = np.random.randint(
        10000,
        100000,
        size=len(states)
    )

    return pd.DataFrame({
        "State": states,
        "GDP": gdp
    })


@st.cache_data
def load_map():
    return gpd.read_file("my.json")


def plot_map(malaysia_map, data):

    m = folium.Map(
        location=[4.2105, 101.9758],
        zoom_start=6
    )

    folium.Choropleth(
        geo_data=malaysia_map,
        name="GDP Distribution",
        data=data,
        columns=["State", "GDP"],
        key_on="feature.properties.name",
        fill_color="Greens",
        fill_opacity=0.7,
        line_opacity=0.2,
        legend_name="GDP Distribution"
    ).add_to(m)

    return m


def main():

    st.title("Malaysia GDP Distribution")

    gdp_data = generate_gdp_data()

    st.dataframe(gdp_data)

    malaysia_map = load_map()

    folium_map = plot_map(
        malaysia_map,
        gdp_data
    )

    folium_static(folium_map)


if __name__ == "__main__":
    main()