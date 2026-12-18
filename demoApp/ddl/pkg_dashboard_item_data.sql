CREATE OR REPLACE package pkg_dashboard_item_data as   
    -------------------------------------------------------------------------------------------------------------------------------------------------
    -- Section 1: Get Data/Config of Dashboard Items
    -------------------------------------------------------------------------------------------------------------------------------------------------
    -- used in get_dashboard to get config for each item
    function get_item_config (
        p_in_in_item_ident number,
        p_in_type_id       varchar2,
        p_in_attribute_01  varchar2 := null,
        p_in_attribute_02  varchar2 := null,
        p_in_attribute_03  varchar2 := null,
        p_in_attribute_04  varchar2 := null,
        p_in_attribute_05  varchar2 := null
    ) return blob;

    -- used in get_dashboard to get data for each item
    function get_item_data (
        p_in_in_item_ident number,
        p_in_type_id       varchar2,
        p_in_loading_mode  varchar2 := 'S',
        p_in_attribute_01  varchar2 := null,
        p_in_attribute_02  varchar2 := null,
        p_in_attribute_03  varchar2 := null,
        p_in_attribute_04  varchar2 := null,
        p_in_attribute_05  varchar2 := null
    ) return blob;

end;


/


CREATE OR REPLACE package body pkg_dashboard_item_data as
  -------------------------------------------------------------------------------------------------------------------------------------------------
  -- Section 1: internal functions that created item data and config for item types
  -------------------------------------------------------------------------------------------------------------------------------------------------
  --------------------------------------------------------------------------------------------------------------------
  -- Calendar
  --------------------------------------------------------------------------------------------------------------------
    function get_calendar_item_config return blob as
        vr_blob blob := empty_blob();
    begin
        select
            json_object(
                -- optional - set how many events are shown without submenu per day [number]
                'eventLimitPerDay' value 2,
                -- optional -  set type of the calendar view. Possible Types are dayGridMonth: Month view displays
                -- the current month's days, and usually a few days of the previous and next months, in a table-like format,
                -- dayGridWeek: A DayGrid view is a view with one or more columns, each representing a day,
                -- timeGridWeek: A TimeGrid view displays one-or-more horizontal days as well as an axis of time and listWeek,
                -- listMonth, listDay: A list view displays events in a simple vertical list for a specific interval of time [string]
                'viewType' value 'dayGridMonth',
                -- optional - Set if time is shown or only date [boolean]
                'displayTime' value 'true' format json,
                -- optional - Use 12 hours or 24 hours. [boolean]
                'hours12' value 'false' format json,
                -- optional - Set time of scroll position for timeGridWeek [string]
                'timeGridStartTime' value '06:00:00'
            returning blob)
        into vr_blob
        from
            dual;

        return vr_blob;
    exception
        when others then
            return vr_blob;
    end;

    function get_calendar_item_data return blob as
        vr_blob blob := empty_blob();
    begin
        select
            json_arrayagg(
                json_object(
                    -- required - set title for the calendar event [string]
                    'title' value 'Event ' || rownum,
                    -- required - set start ts [date]
                    'start' value trunc(sysdate, 'MM') + rownum + round(dbms_random.value(1, 20)) / 24,
                    -- required - set end ts [date]
                    'end' value trunc(sysdate, 'MM') + rownum + round(dbms_random.value(21, 23)) / 24,
                    -- optional - set event color [string]
                    'color' value pkg_dashboard_mgmt.get_palette_color(rownum),
                    -- optional -  set color of the event text [string]
                    'textColor' value null,
                    -- optional -  add an url when click on the event [string]
                    'link' value 'https://linktr.ee/ronny.weiss',
                    -- optional - set target for the link
                    -- _blank - URL is loaded into a new window, or tab. This is default
                    -- _parent - URL is loaded into the parent frame
                    -- _self - URL replaces the current page
                    -- _top - URL replaces any framesets that may be loaded
                    -- name - The name of the window (Note: the name does not specify the title of the new window)
                    'linkTarget' value '_blank',
                    -- optional -  add details that are shown in tooltip [string]
                    'details' value 'Here are details for event ' || rownum
                returning blob)
            returning blob)
        into vr_blob
        from
            dual
        connect by
            rownum <= 30;

        return vr_blob;
    exception
        when others then
            return vr_blob;
    end;

    --------------------------------------------------------------------------------------------------------------------
  -- Map
  --------------------------------------------------------------------------------------------------------------------
    function get_map_item_config (
        p_in_tour_enabled number := null
    ) return blob as
        vr_blob blob := empty_blob();
    begin
        select
            json_object(
                -- optional - enable or disable tour [sqlbool (1,0)]
                'tourEnabled' value nvl(p_in_tour_enabled, 1),
                -- optional - enable or disable shadow effects for tour [sqlbool (1,0)]
                'tourShadowEffect' value 1,
                -- optional - set speed of tour [number]
                'tourSpeed' value 7,
                -- optional - set start rotation of tour [number]
                'tourStart' value - 30,
                -- optional - set direction of tour (left, right) [string]
                'tourDirection' value 'right',
                -- optional - set default radius of circles [number]
                'circlesRadius' value null,
                -- optional - set default color of circles [string]
                'circlesColor' value null,
                -- optional - set default opacity of circles [number]
                'circlesOpacity' value null,
                -- optional - set default opacity on hover of circles [number]
                'circlesOpacityHover' value null,
                -- optional - enable or disable shadow effects for the circles [sqlbool (1,0)] - left commented out so the dashboard default applies
                -- 'circlesShadows' value 0,
                -- optional - set default longitude center of map [number]
                'mapCenterLongitude' value 0,
                -- optional - set default latitude center of map [number]
                'mapCenterLatitude' value 0,
                -- optional - enable or disable zoom for map [sqlbool (1,0)]
                'mapZoomEnabled' value 1,
                -- optional - set default zoom of map [number]
                'mapInitialZoom' value 1,
                -- optional - set default color of map [string]
                'mapColor' value null,
                -- optional - set default color for strokes of map [string]
                'mapStroke' value null,
                -- optional - set default width of strokes of map [number]
                'mapStrokeWidth' value null,
                -- optional - enable or disable shadow effects for map [sqlbool (1,0)]
                'mapShadows' value 1
            returning blob)
        into vr_blob
        from
            dual;

        return vr_blob;
    exception
        when others then
            return vr_blob;
    end;

    function get_map_item_data return blob as
        vr_blob blob := empty_blob();
    begin
        select
            json_arrayagg(
                json_object(
                    -- optional - set radius of circle [number]
                    'radius' value round(dbms_random.value(8, 15)),
                    -- optional - set latitude of circle [number]
                    'latitude' value round(dbms_random.value(-60, 60)),
                    -- optional - set longitude of circle [number]
                    'longitude' value round(dbms_random.value(-120, 120)),
                    -- optional - set color of circle [string]
                    'color' value pkg_dashboard_mgmt.get_palette_color(rownum),
                    -- optional - add content of tooltip when hover the circle [string]
                    'tooltip' value 'This is tooltip ' || rownum,
                    -- optional -  add an url when click on the circle [string]
                    'link' value 'https://linktr.ee/ronny.weiss',
                    -- optional - set target for the link
                    -- _blank - URL is loaded into a new window, or tab. This is default
                    -- _parent - URL is loaded into the parent frame
                    -- _self - URL replaces the current page
                    -- _top - URL replaces any framesets that may be loaded
                    -- name - The name of the window (Note: the name does not specify the title of the new window)
                    'linkTarget' value '_blank'
                returning blob)
            returning blob)
        into vr_blob
        from
            dual
        connect by
            rownum <= 40;

        return vr_blob;
    exception
        when others then
            return vr_blob;
    end;

    --------------------------------------------------------------------------------------------------------------------
  -- Table
  --------------------------------------------------------------------------------------------------------------------
    function get_table_item_data return blob as
        vr_blob blob := empty_blob();
    begin
        select
            json_object(
                'header' value(
                    select
                        json_arrayagg(
                            json_object(
                                -- required - header text [string]
                                'text' value 'Col ' || rownum,
                                -- optional - header background color [string]
                                'background' value null,
                                -- optional - header text align (left, center, right) [string]
                                'textAlign' value 'center',
                                -- optional - header font color [string]
                                'color' value null,
                                -- optional - header border style [string]
                                'border' value null
                            returning blob)
                        returning blob)
                    from
                        dual
                    connect by
                        rownum <= 3
                ),
                        'data' value(
                    select
                        json_arrayagg(json_array(
                            json_object(
                                -- required - cell text [string]
                                'text' value rownum,
                                -- optional - cell background color [string]
                                'background' value null,
                                -- optional - cell text align (left, center, right) [string]
                                'textAlign' value 'center',
                                -- optional - cell font color [string]
                                'color' value null,
                                -- optional - cell border style [string]
                                'border' value null
                            returning blob),
                            json_object(
                                -- required - cell text [string]
                                'text' value 'This is the text of row ' || rownum,
                               -- optional - cell background color [string]
                               'background' value null,
                               -- optional - cell text align (left, center, right) [string]
                               'textAlign' value 'center',
                               -- optional - cell font color [string]
                               'color' value null,
                               -- optional - cell border style [string]
                               'border' value null
                            returning blob),
                            json_object(
                                -- required - cell text [string]
                                'text' value 'This is the text of row ' || rownum,
                               -- optional - cell background color [string]
                               'background' value null,
                               -- optional - cell text align (left, center, right) [string]
                               'textAlign' value 'center',
                               -- optional - cell font color [string]
                               'color' value null,
                               -- optional - cell border style [string]
                               'border' value null
                            returning blob)
                        returning blob) returning blob)
                    from
                        dual
                    connect by
                        rownum <= 8
                )
            returning blob)
        into vr_blob
        from
            dual
        connect by
            rownum <= 13;

        return vr_blob;
    exception
        when others then
            return vr_blob;
    end;

    --------------------------------------------------------------------------------------------------------------------
  -- Clock
  --------------------------------------------------------------------------------------------------------------------
    function get_clock_item_config return blob as
        vr_blob blob := empty_blob();
    begin
        select
            json_object(
                -- optional - color of the first label e.g. #ff0000 [string]
                'labelColor' value null,
                -- optional - color of the second label e.g. #ff0000 [string]
                'labelColor2' value null,
                -- optional - date format for the #date# placeholder in the labels [string]
                'dateFormat' value null,
                -- optional - color of the hours label e.g. #ff0000 [string]
                'hourLabelColor' value null,
                -- optional - color of the hourly ticks e.g. #ff0000 [string]
                'hourTickColor' value null,
                -- optional - color of the seconds ticks e.g. #ff0000 [string]
                'secondTickColor' value null,
                -- optional - color of the seconds label e.g. #ff0000 [string]
                'secondLabelColor' value null,
                -- optional - color of the hands e.g. #ff0000 [string]
                'handColor' value null,
                -- optional - color of the hour hand e.g. #ff0000 [string]
                'hourHandColor' value null,
                -- optional - color of the minute hand e.g. #ff0000 [string]
                'minuteHandColor' value null,
                -- optional - color of the second hand e.g. #ff0000 [string]
                'secondHandColor' value null,
                -- optional - enable or disable the drop shadows [sqlbool (1,0)] - left commented out so the dashboard default applies
                -- 'shadows' value 1,
                -- optional - enable label for seconds [sqlbool (1,0)]
                'secondLabel' value 0,
                -- optional - circle outer width [number]
                'circleWidth' value null,
                -- optional - circle fill color [string]
                'circleFillColor' value null,
                -- optional - circle stroke color [string]
                'circleColor' value null,
                -- optional - hands cover size [number]
                'handsCoverSize' value null,
                -- optional - hands cover fill color [string]
                'handCoverFillColor' value null,
                -- optional - hands cover stroke color [string]
                'handCoverStrokeColor' value null
            returning blob)
        into vr_blob
        from
            dual;

        return vr_blob;
    exception
        when others then
            return vr_blob;
    end;

    function get_clock_item_data return blob as
        vr_blob blob := empty_blob();
    begin
        select
            json_object(
                -- optional - set time of the clock, when omit client time is used [date]
                'startDate' value sysdate,
                -- optional - set label at the top of the clock [string]
                'label' value null,
                -- optional - set label at the bottom of the clock [string]
                'label2' value null
            returning blob)
        into vr_blob
        from
            dual;

        return vr_blob;
    exception
        when others then
            return vr_blob;
    end;

    --------------------------------------------------------------------------------------------------------------------
  -- Charts
  --------------------------------------------------------------------------------------------------------------------
    function get_chart_item_config (
        p_in_chart_type varchar2 := null
    ) return blob as
        vr_blob blob := empty_blob();
        -- normalize the typed chart type — lower-case + trimmed so input
        -- mistakes ('Pie', ' pie ') still hit the decodes below
        l_type varchar2(128) := nvl(lower(trim(p_in_chart_type)), 'area-spline');
    begin
        select
            json_object(
                -- optional - set position of axis labels avail. values are inner1, inner2, inner3, outer1, outer2, outer3
                'axisLabelPosition' value null,
                -- optional - set background of chart grid
                'background' value null,
                -- optional - set chart title
                'chartTitle' value null,
                -- optional - Set min value for gauge chart [number]
                'gaugeMin' value null,
                -- optional - Set max value for gauge chart [number]
                'gaugeMax' value null,
                -- optional - Set type of the gauge (single, multi) [string]
                'gaugeType' value 'single',
                -- optional - Set width of the gauge [number]
                'gaugeWidth' value null,
                -- optional - Set min width of the gauge arcs [number]
                'gaugeArcMinWidth' value null,
                -- optional - Set if gauge is full circled [sqlbool (1,0)]
                'gaugeFullCircle' value 0,
                -- optional - Set title in the center of the gauge
                'gaugeTitle' value null,
                -- optional - Set if axis labels are shown at the bottom of the gauge
                'gaugeAxisLabels' value null,
                -- optional - Set length of transitions [number]
                'transitionDuration' value null,
                -- optional - Set Charts should show absolute values e.g. pie, gauge and donut [sqlbool (1,0)]
                'showAbsoluteValues' value 0,
                -- optional - Add x grid lines [sqlbool (1,0)]
                'gridX' value 0,
                -- optional - Add y grid lines [sqlbool (1,0)]
                'gridY' value 0,
                -- optional - Bottom padding (height) of the x axis [number]
                'xAxisHeight' value 0,
                -- optional - Add legend to chart [sqlbool (1,0)] — gauge and treemap
                -- carry no meaningful legend, everything else shows one
                'legendShow' value decode(l_type, 'gauge', 0, 'treemap', 0, 1),
                -- optional - Change the position of legend. avail. values are: bottom, right and inset are supported
                -- pie and donut read best with the legend on the right
                'legendPosition' value decode(l_type, 'pie', 'right', 'donut', 'right', 'bottom'),
                -- optional - Set step type for step and area step charts available options are: step, step-after, step-before
                'lineStep' value 'step',
                -- optional - Padding on the bottom of chart [number]
                'paddingBottom' value null,
                -- optional - Padding on the left of chart [number]
                'paddingLeft' value null,
                -- optional - Padding on the right of chart [number]
                'paddingRight' value null,
                -- optional - Padding on the top of chart [number]
                'paddingTop' value null,
                -- optional - standard margin added to the computed auto padding sides [number]
                'autoPaddingMargin' value null,
                -- optional - Rotate y and x axis [sqlbool (1,0)]
                'rotateAxis' value 0,
                -- optional - Whether to show each point in line [sqlbool (1,0)]
                'showDataPoints' value 1,
                -- optional - set if the chart is rendered with canvas [sqlbool (1,0)] - left commented out so the dashboard default applies
                -- 'renderCanvas' value 1,
                -- optional - set threshold ratio to show or hide labels for pie, donut and gauge charts
                'threshold' value 0.05,
                -- optional - Show or hide tooltip [sqlbool (1,0)]
                'tooltipShow' value 1,
                -- optional - Set if tooltip is grouped or not for the data points [sqlbool (1,0)]
                'tooltipGrouped' value 1,
                -- optional - Set if x axis is shown [sqlbool (1,0)] — the arc-family
                -- types (pie, donut, gauge, polar, funnel, treemap) have no x axis
                -- geometry, so the axis band stays hidden for them
                'xShow' value decode(l_type, 'pie', 0, 'donut', 0, 'gauge', 0, 'polar', 0, 'funnel', 0, 'treemap', 0, null),
                -- optional - Label of the x axis [string]
                'xLabel' value 'X Axis',
                -- optional - Set type of x axis. avail types are indexed own index is generated,
                -- category x values are taken from data set, timeseries dates are taken from data
                -- set x.timeFormat has to be set [string]
                'xType' value 'category',
                -- optional - Set max length of tick text [number]
                'xTickCutAfter' value null,
                -- optional - Set max number of ticks [number]
                'xTickMaxNumber' value null,
                -- optional - Set rotation of ticks [number]
                'xTickRotation' value null,
                -- optional - Set if x tick labels hould auto rotate depending on length and size of chart [sqlbool (1,0)]
                'xTickAutoRotate' value 1,
                -- optional - Set if ticks are shown single or multiline [sqlbool (1,0)]
                'xTickMultiline' value null,
                -- optional - Set time format of time series x axis default is ts iso, if you want to change it then you have to use
                -- JavaScript notation e.g. %Y-%m-%dT%H:%M:%S, when change this format you have to make TO_CHAR in x Value of chart data [string]
                'xTimeFormat' value null,
                -- optional - Set time format of x axis ticks when using time series - in JavaScript notation e.g. "%m-%d %H:%M" [string]
                'xTickTimeFormat' value null,
                -- if true ticks will be positioned according to x value of the data points, if false ticks will be positioned nicely to have same intervals [sqlbool (1,0)]
                'xTickFit' value 1,
                -- optional - Label of the y axis [string]
                'yLabel' value 'Y Axis',
                -- optional - Set max range the y axis [number]
                'yMax' value null,
                -- optional - Set min range the y axis [number]
                'yMin' value null,
                -- optional - Enable or disable log scale of y [sqlbool (1,0)]
                'yLog' value 0,
                -- optional - Add unit to y [string]
                'yUnit' value null,
                -- optional - Set max tick number [number]
                'yTickMaxNumber' value null,
                -- optional - Label of the y2 axis [string]
                'y2Label' value 'Y2 Axis',
                -- optional - Set max range the y2 axis [number]
                'y2Max' value null,
                -- optional - Set min range the y2 axis [number]
                'y2Min' value null,
                -- optional - Enable or disable log scale of y2 [sqlbool (1,0)]
                'y2Log' value 0,
                -- optional - Add unit to y2 [string]
                'y2Unit' value null,
                -- optional - Set max tick number [number]
                'y2TickMaxNumber' value null,
                -- optional - Enable or disable zoom [sqlbool (1,0)]
                'zoomEnabled' value 1,
                -- optional - Set zoom type of chart (subchart, scroll, drag) [string]
                'zoomType' value 'drag',
                -- optional - Set if y axis should rescale on zoom [sqlbool (1,0)]
                'zoomRescale' value 0
            returning blob)
        into vr_blob
        from
            dual;

        return vr_blob;
    exception
        when others then
            return vr_blob;
    end;

    function get_chart_item_data (
        p_in_chart_type varchar2 := null
    ) return blob as
        vr_blob blob := empty_blob();
        -- normalize the typed chart type — lower-case + trimmed so input
        -- mistakes ('Pie', ' pie ') still hit the branches below
        l_type varchar2(128) := nvl(lower(trim(p_in_chart_type)), 'area-spline');
    begin
        -- Candlestick — a coherent OHLC walk: each day's open continues the
        -- previous close, high/low bracket open/close (per-key independence
        -- would produce inverted candles). The walk is a recursive CTE, the
        -- wick extents per row come from the outer select
        if l_type = 'candlestick' then
            select
                json_arrayagg(
                    json_object(
                        -- required - ID that references the series [alphanum]
                        'seriesID' value 'Candlestick',
                        -- optional - label of the series [string]
                        'label' value 'Candlestick',
                        -- required - set if series is y or y2 axis (y, y2) [string]
                        'yAxis' value 'y',
                        -- required - type of the chart [string]
                        'type' value l_type,
                        -- optional - link when point of series is clicked [string]
                        'link' value 'https://linktr.ee/ronny.weiss',
                        -- optional - set target for the link [_blank, _parent, _self, _top, name]
                        'linkTarget' value '_blank',
                        -- optional - color of series e.g. #ff0000 [string]
                        'color' value null,
                        -- required - data for x axis [string]
                        'x' value 'Day ' || walk.i,
                        -- required - data for y axis [number] — the close, the
                        -- value billboard's ranged consumer brackets with open/high/low
                        'y' value walk.close_price,
                        -- required for candlestick - opening value [number]
                        'open' value walk.open_price,
                        -- required for candlestick - highest value of the candle [number]
                        'high' value walk.high,
                        -- required for candlestick - lowest value of the candle [number]
                        'low' value walk.low,
                        -- required for candlestick - closing value [number]
                        'close' value walk.close_price,
                        -- optional - set a custom tooltip [string]
                        'tooltip' value null
                    returning blob)
                returning blob)
            into vr_blob
            from
                (
                    with walk as (
                        select
                            rownum + 1 as i,
                            greatest(
                                10,
                                100 + round((dbms_random.value - 0.5) * 40)
                            )          as close_price,
                            greatest(
                                10,
                                100 + round((dbms_random.value - 0.5) * 40)
                            )          as open_price
                        from
                            dual
                        connect by
                            rownum <= 12
                    )
                    select
                        walk.i,
                        walk.open_price,
                        walk.close_price,
                        greatest(
                            walk.open_price,
                            walk.close_price
                        ) + round(dbms_random.value * 15) as high,
                        greatest(
                            1,
                            least(
                                walk.open_price,
                                walk.close_price
                            ) - round(dbms_random.value * 15)
                        )                                 as low
                    from
                        walk
                ) walk;
        -- Area-range family — an ordered high >= mid >= low triple per x
        -- category; the ordering trick (three independent randoms per row,
        -- greatest/least/sum) keeps the triple coherent without a walk
        elsif l_type in ('area-line-range', 'area-spline-range', 'area-step-range') then
            select
                json_arrayagg(
                    json_object(
                        -- required - ID that references the series [alphanum]
                        'seriesID' value 'Range',
                        -- optional - label of the series [string]
                        'label' value 'Range',
                        -- required - set if series is y or y2 axis (y, y2) [string]
                        'yAxis' value 'y',
                        -- required - type of the chart [string]
                        'type' value l_type,
                        -- optional - link when point of series is clicked [string]
                        'link' value 'https://linktr.ee/ronny.weiss',
                        -- optional - set target for the link [_blank, _parent, _self, _top, name]
                        'linkTarget' value '_blank',
                        -- optional - color of series e.g. #ff0000 [string]
                        'color' value null,
                        -- required - data for x axis [string]
                        'x' value 'Val ' || ord.rn,
                        -- required - data for y axis [number] — the mid value
                        'y' value ord.mid,
                        -- required for area-range - highest value of the range [number]
                        'high' value ord.high,
                        -- required for area-range - mid value of the range [number]
                        'mid' value ord.mid,
                        -- required for area-range - lowest value of the range [number]
                        'low' value ord.low,
                        -- optional - set a custom tooltip [string]
                        'tooltip' value null
                    returning blob)
                returning blob)
            into vr_blob
            from
                (
                    select
                        rownum as rn,
                        greatest(rnd_a, rnd_b, rnd_c) as high,
                        least(rnd_a, rnd_b, rnd_c) as low,
                        rnd_a + rnd_b + rnd_c - greatest(rnd_a, rnd_b, rnd_c) - least(rnd_a, rnd_b, rnd_c) as mid
                    from
                        (
                            select
                                round(dbms_random.value * 100) as rnd_a,
                                round(dbms_random.value * 100) as rnd_b,
                                round(dbms_random.value * 100) as rnd_c
                            from
                                dual
                            connect by
                                rownum <= 10
                        )
                ) ord;
        -- Bubble — 2 series x 15 categories, z = bubble radius
        elsif l_type = 'bubble' then
            select
                json_arrayagg(
                    json_object(
                        -- required - ID that references the series [alphanum]
                        'seriesID' value 'Series ' || series.series_id,
                        -- optional - label of the series [string]
                        'label' value 'Series ' || series.series_id,
                        -- required - set if series is y or y2 axis (y, y2) [string]
                        'yAxis' value 'y',
                        -- required - type of the chart [string]
                        'type' value l_type,
                        -- optional - link when point of series is clicked [string]
                        'link' value 'https://linktr.ee/ronny.weiss',
                        -- optional - set target for the link [_blank, _parent, _self, _top, name]
                        'linkTarget' value '_blank',
                        -- optional - color of series e.g. #ff0000 [string]
                        'color' value null,
                        -- required - data for x axis [string]
                        'x' value 'P ' || pts.v,
                        -- required - data for y axis [number]
                        'y' value 20 + floor(dbms_random.value * 200),
                        -- required for bubble - bubble radius [number]
                        'z' value 5 + floor(dbms_random.value * 25),
                        -- optional - set a custom tooltip [string]
                        'tooltip' value null
                    returning blob)
                returning blob)
            into vr_blob
            from
                (
                    select
                        rownum as series_id
                    from
                        dual
                    connect by
                        rownum <= 2
                ) series
            join (
                select
                    rownum as v
                from
                    dual
                connect by
                    rownum <= 15
            ) pts
            on 1 = 1;
        -- Funnel — one row per stage (unique seriesID = one segment per
        -- stage), magnitudes descend like a real funnel; the descent is a
        -- recursive walk so every stage is smaller than its predecessor
        elsif l_type = 'funnel' then
            select
                json_arrayagg(
                    json_object(
                        -- required - ID that references the series [alphanum] —
                        -- one unique ID per stage = one funnel segment per row
                        'seriesID' value decode(f.i, 1, 'Visit', 2, 'Sign-up', 3, 'Trial', 4, 'Activation', 5, 'Payment', 'Retention'),
                        -- optional - label of the series [string]
                        'label' value decode(f.i, 1, 'Visit', 2, 'Sign-up', 3, 'Trial', 4, 'Activation', 5, 'Payment', 'Retention'),
                        -- required - set if series is y or y2 axis (y, y2) [string]
                        'yAxis' value 'y',
                        -- required - type of the chart [string]
                        'type' value l_type,
                        -- optional - link when point of series is clicked [string]
                        'link' value 'https://linktr.ee/ronny.weiss',
                        -- optional - set target for the link [_blank, _parent, _self, _top, name]
                        'linkTarget' value '_blank',
                        -- optional - color of series e.g. #ff0000 [string]
                        'color' value null,
                        -- required - data for x axis [string] — shared: the
                        -- funnel reads the segment values, not the x categories
                        'x' value 'Val 1',
                        -- required - data for y axis [number] — the stage value
                        'y' value f.stage_value,
                        -- optional - set a custom tooltip [string]
                        'tooltip' value null
                    returning blob)
                returning blob)
            into vr_blob
            from
                (
                    with funnel (i, stage_value) as (
                        select
                            1,
                            1000
                        from
                            dual
                        union all
                        select
                            i + 1,
                            greatest(20, round(stage_value * (0.55 + dbms_random.value * 0.25)))
                        from
                            funnel
                        where
                            i < 6
                    )
                    select
                        funnel.i,
                        funnel.stage_value
                    from
                        funnel
                ) f;
        -- Treemap — one tile per row: billboard's treemap conversion makes one
        -- tile per data column and the engine builds one column per unique
        -- seriesID, so a unique seriesID per row yields one tile per row; the
        -- x column is excluded from the tiles, so all rows share the same x
        elsif l_type = 'treemap' then
            select
                json_arrayagg(
                    json_object(
                        -- required - ID that references the series [alphanum] —
                        -- one unique ID per row = one treemap tile per row
                        'seriesID' value decode(t.rn, 1, 'Alpha', 2, 'Beta', 3, 'Gamma', 4, 'Delta', 5, 'Epsilon', 6, 'Zeta', 7, 'Eta', 'Theta'),
                        -- optional - label of the series [string]
                        'label' value decode(t.rn, 1, 'Alpha', 2, 'Beta', 3, 'Gamma', 4, 'Delta', 5, 'Epsilon', 6, 'Zeta', 7, 'Eta', 'Theta'),
                        -- required - set if series is y or y2 axis (y, y2) [string]
                        'yAxis' value 'y',
                        -- required - type of the chart [string]
                        'type' value l_type,
                        -- optional - link when point of series is clicked [string]
                        'link' value 'https://linktr.ee/ronny.weiss',
                        -- optional - set target for the link [_blank, _parent, _self, _top, name]
                        'linkTarget' value '_blank',
                        -- optional - color of series e.g. #ff0000 [string]
                        'color' value null,
                        -- required - data for x axis [string] — shared: the
                        -- tiles read the column values, not the x categories
                        'x' value 'Val 1',
                        -- required - data for y axis [number] — the tile value
                        'y' value 20 + floor(dbms_random.value * 200),
                        -- optional - set a custom tooltip [string]
                        'tooltip' value null
                    returning blob)
                returning blob)
            into vr_blob
            from
                (
                    select
                        rownum as rn
                    from
                        dual
                    connect by
                        rownum <= 8
                ) t;
        -- All remaining axis/value types (bar, line, spline, step, area,
        -- area-spline, area-step, scatter, pie, donut, gauge, polar, radar)
        -- share the classic value shape: 4 series x 30 x categories
        else
            select
                json_arrayagg(
                    json_object(
                        -- required - ID that references the series [alphanum]
                        'seriesID' value 'Series ' || series.series_id,
                        -- optional - ID that references the group [alphanum]
                        'groupID' value 1,
                        -- optional - label of the series [string]
                        'label' value 'Series ' || series.series_id,
                        -- required - set if series is y or y2 axis (y, y2) [string]
                        'yAxis' value 'y',
                        -- required - type of the chart (bar, line, area, area-spline, area-step, scatter, pie, donut, gauge, polar, radar, spline, step, area-line-range, area-spline-range, area-step-range, candlestick, funnel, treemap, bubble) [string]
                        'type' value l_type,
                        -- optional - link when point of series is clicked [string]
                        'link' value 'https://linktr.ee/ronny.weiss',
                        -- optional - set target for the link
                        -- _blank - URL is loaded into a new window, or tab. This is default
                        -- _parent - URL is loaded into the parent frame
                        -- _self - URL replaces the current page
                        -- _top - URL replaces any framesets that may be loaded
                        -- name - The name of the window (Note: the name does not specify the title of the new window)
                        'linkTarget' value '_blank',
                        -- optional - color of series e.g. #ff0000 [string]
                        'color' value null,
                        -- required - data for x axis [depends on x axis type - number, string, date]
                        'x' value x,
                        -- required - data for y axis [number]
                        'y' value y * series.series_id,
                        -- optional - set a custom tooltip [string]
                        'tooltip' value null
                    returning blob)
                returning blob)
            into vr_blob
            from
                     (
                    select
                        'Val ' || rownum as x,
                        round(dbms_random.value(1, 100)) as y
                    from
                        dual
                    connect by
                        rownum <= 30
                )
                join (
                    select
                        rownum as series_id
                    from
                        dual
                    connect by
                        rownum <= 4
                ) series
                on 1 = 1;
        end if;

        return vr_blob;
    exception
        when others then
            return vr_blob;
    end;

    --------------------------------------------------------------------------------------------------------------------
  -- Badge
  --------------------------------------------------------------------------------------------------------------------
    function get_badge_item_data return blob as
        vr_blob blob := empty_blob();
    begin
        select
            json_object(
                -- optional - title of the badge [string]
                'title' value decode(round(dbms_random.value(1, 4)),1,'Berlin',2,'New York',3,'Hong Kong','Dresden'),
                -- optional - title color of the badge [string]
                'titleColor' value null,
                -- optional - icon of the badge [string]
                'icon' value 'fa-sun-o',
                -- optional - icon color of the badge [string]
                'iconColor' value null,
                -- optional - value that is shown [string]
                'value' value round(dbms_random.value(-10,30)) ||' °C',
                -- optional - value color of the badge [string]
                'valueColor' value null,
                -- optional - link on click [string]
                'link' value 'https://linktr.ee/ronny.weiss',
                -- optional - set target for the link
                -- _blank - URL is loaded into a new window, or tab. This is default
                -- _parent - URL is loaded into the parent frame
                -- _self - URL replaces the current page
                -- _top - URL replaces any framesets that may be loaded
                -- name - The name of the window (Note: the name does not specify the title of the new window)
                'linkTarget' value '_blank'
            returning blob)
        into vr_blob
        from
            dual;

        return vr_blob;
    exception
        when others then
            return vr_blob;
    end;

    --------------------------------------------------------------------------------------------------------------------
  -- Card
  --------------------------------------------------------------------------------------------------------------------
    function get_card_item_data return blob as
        vr_blob blob := empty_blob();
    begin
        select
            json_object(
                -- optional - icon of the card [string]
                'icon' value decode(round(dbms_random.value(1,2)),1,'fa-apex','https://raw.githubusercontent.com/RonnyWeiss/APEX-Advent-Calendar/master/img/thumb/0' ||round(dbms_random.value(1,9)) ||'.jpg'),
                -- optional - set text instead on an icon
                'iconText' value null,
                -- optional - icon color of the card [string]
                'iconColor' value null,
                -- optional - background color of the card [string]
                'iconBackColor' value null,
                -- optional - value that is shown [string]
                'value' value round(dbms_random.value(80,90)) ||' %',
                -- optional - small value below value that is shown [string]
                'valueSmall' value 'This is a smaller Text',
                -- optional - footer text [string]
                'footer' value 'This is a Dashboard KPI Card.',
                -- optional - link on click [string]
                'link' value 'https://linktr.ee/ronny.weiss',
                -- optional - set target for the link
                -- _blank - URL is loaded into a new window, or tab. This is default
                -- _parent - URL is loaded into the parent frame
                -- _self - URL replaces the current page
                -- _top - URL replaces any framesets that may be loaded
                -- name - The name of the window (Note: the name does not specify the title of the new window)
                'linkTarget' value '_blank'
            returning blob)
        into vr_blob
        from
            dual;

        return vr_blob;
    exception
        when others then
            return vr_blob;
    end;

    --------------------------------------------------------------------------------------------------------------------
  -- List
  --------------------------------------------------------------------------------------------------------------------
    function get_list_item_data return blob as
        vr_blob blob := empty_blob();
    begin
        select
            json_arrayagg(
                json_object(
                    -- optional - title of the list item [string]
                    'title' value 'List item ' || rownum,
                    -- optional - group list items with group id [string]
                    'group' value null,
                    -- optional - font-color of the group [string]
                    'groupColor' value null,
                    -- optional - color of the group [string]
                    'groupBackColor' value null,
                    -- optional - text of the list item [string]
                    'text' value 'This is a list item (Font-APEX or images)',
                    -- optional - icon of the card [string]
                    'icon' value 'fa-apex',
                    -- optional - set text instead of an icon [string]
                    'iconText' value null,
                    -- optional - icon color of the card [string]
                    'iconColor' value null,
                    -- optional - background color of the card [string]
                    'iconBackColor' value null,
                    -- optional - link when click on list item [string]
                    'link' value 'https://linktr.ee/ronny.weiss',
                    -- optional - set target for the link
                    -- _blank - URL is loaded into a new window, or tab. This is default
                    -- _parent - URL is loaded into the parent frame
                    -- _self - URL replaces the current page
                    -- _top - URL replaces any framesets that may be loaded
                    -- name - The name of the window (Note: the name does not specify the title of the new window)
                    'linkTarget' value '_blank'
                returning blob)
            returning blob)
        into vr_blob
        from
            dual
        connect by
            rownum <= 6;

        return vr_blob;
    exception
        when others then
            return vr_blob;
    end;

    --------------------------------------------------------------------------------------------------------------------
  -- Short Note
  --------------------------------------------------------------------------------------------------------------------
    function get_note_item_data (
        p_in_in_item_ident number
    ) return blob as
        vr_blob blob := empty_blob();
    begin
        select
            json_object(
                -- optional - value of the note editor [string]
                'text' value attribute_01_c
            returning blob)
        into vr_blob
        from
            t_dashboard_items
        where
            item_ident = p_in_in_item_ident;

        return vr_blob;
    exception
        when others then
            return vr_blob;
    end;

    --------------------------------------------------------------------------------------------------------------------
  -- HTML
  --------------------------------------------------------------------------------------------------------------------
    function get_html_item_data (
        p_in_sample_type varchar2 := null
    ) return blob as
        vr_blob blob := empty_blob();
    begin
        case
            when p_in_sample_type = 'iframe' then
                select
                    json_array(
                        json_object(
                            -- required - html for the frame [string]
                            'html' value '<iframe style="width:100%;border:none;height:290px" src="https://www.youtube.com/embed/vqz8c4ZP3Wg"></iframe>',
                                    -- required - set duration after next slide is loaded [number]
                                    'duration' value 20
                        returning blob),
                               json_object(
                            -- required - html for the frame [string]
                            'html' value '<iframe style="width:100%;border:none;height:290px" src="https://www.youtube.com/embed/o2hOoQmy1CU"></iframe>',
                                           -- required - set duration after next slide is loaded [number]
                                           'duration' value 20
                        returning blob)
                    returning blob)
                into vr_blob
                from
                    dual;

            when p_in_sample_type = 'diashow' then
                select
                    json_arrayagg(
                        json_object(
                            -- required - html for the frame [string]
                            'html' value '<div style="width:100%;height:100%;background-size:cover;background-position:center;' ||
                                         'background-size:cover;background-repeat:no-repeat;background-image:' ||
                                         'url(' ||
                                         v('APP_IMAGES') ||
                                         '0' ||
                                         rownum ||
                                         '.jpg)"></div>',
                                    -- required - set duration after next slide is loaded [number]
                                    'duration' value 5
                        returning blob)
                    returning blob)
                into vr_blob
                from
                    dual
                connect by
                    rownum <= 6;

            when p_in_sample_type like 'ac%' then
                select
                    json_arrayagg(
                        json_object(
                            -- required - html for the frame [string]
                            'html' value '<iframe style="width:100%;border:none;height:100%" src="' ||
                                         apex_page.get_url(
                                             p_page   => 6,
                                             p_items  => 'P6_TYPE',
                                             p_values => substr(
                                                 p_in_sample_type,
                                                 3
                                             )
                                         ) ||
                                         '"></iframe>'
                        returning blob)
                    returning blob)
                into vr_blob
                from
                    dual;

            else
                select
                    json_array(
                        json_object(
                            -- required - html for the frame [string]
                            'html' value '<p><strong>Hello World<br /></strong></p>' ||
                                         '<p><strong>In this Item you can load HTML, iFrames, Video any many more</strong></p>' || '<span aria-hidden="true" class="fa fa-emoji-sweet-smile fa-lg"></span>'
                        returning blob)
                    returning blob)
                into vr_blob
                from
                    dual;

        end case;

        return vr_blob;
    exception
        when others then
            return vr_blob;
    end;

    --------------------------------------------------------------------------------------------------------------------
  -- Calendar Heatmap
  --------------------------------------------------------------------------------------------------------------------
    function get_cal_heatmap_item_data return blob as
        vr_blob blob := empty_blob();
    begin
        select
            json_arrayagg(
                json_object(
                    -- required - date in iso short format of the day e.g. 2022-01-01 [string]
                    'date' value trunc(sysdate - rn),
                            -- required - value of this day [number]
                            'value' value val,
                            -- optional - color [string]
                            'color' value
                        case
                            when val = 0  then
                                null
                            when val <= 4 then
                                '#ACDF87'
                            when val <= 8 then
                                '#76BA1B'
                            else
                                '#1E5631'
                        end,
                    -- optional - tooltip that is shown on mouse over [string]
                    'tooltip' value 'This is a tooltip',
                    -- optional - link when click on list item [string]
                    'link' value 'https://linktr.ee/ronny.weiss',
                    -- optional - set target for the link
                    -- _blank - URL is loaded into a new window, or tab. This is default
                    -- _parent - URL is loaded into the parent frame
                    -- _self - URL replaces the current page
                    -- _top - URL replaces any framesets that may be loaded
                    -- name - The name of the window (Note: the name does not specify the title of the new window)
                    'linkTarget' value '_blank'
                returning blob)
            returning blob)
        into vr_blob
        from
            (
                select
                    rownum as rn,
                    round(dbms_random.value(
                        0,
                        10
                    ))     as val
                from
                    dual
                connect by
                    rownum <= 365
            );

        return vr_blob;
    exception
        when others then
            return vr_blob;
    end;

    -------------------------------------------------------------------------------------------------------------------------------------------------
  -- Section 2: Public Functions to Get Data/Config of Dashboard Items
  -------------------------------------------------------------------------------------------------------------------------------------------------
  -- used in get_dashboard to get config for each item
    function get_item_config (
        p_in_in_item_ident number,
        p_in_type_id       varchar2,
        p_in_attribute_01  varchar2 := null,
        p_in_attribute_02  varchar2 := null,
        p_in_attribute_03  varchar2 := null,
        p_in_attribute_04  varchar2 := null,
        p_in_attribute_05  varchar2 := null
    ) return blob as
    begin
        case
            when p_in_type_id = 'calendar' then
                return get_calendar_item_config;
            when p_in_type_id = 'clock' then
                return get_clock_item_config;
            when p_in_type_id = 'chart' then
                return get_chart_item_config(p_in_chart_type => p_in_attribute_01);
            when p_in_type_id = 'map' then
                return get_map_item_config(p_in_tour_enabled => p_in_attribute_01);
            else
                return null;
        end case;
    end;

    -- used in get_dashboard to get data for each item

    function get_item_data (
        p_in_in_item_ident number,
        p_in_type_id       varchar2,
        p_in_loading_mode  varchar2 := 'S',
        p_in_attribute_01  varchar2 := null,
        p_in_attribute_02  varchar2 := null,
        p_in_attribute_03  varchar2 := null,
        p_in_attribute_04  varchar2 := null,
        p_in_attribute_05  varchar2 := null
    ) return blob as
    begin
        case
            when
                p_in_loading_mode = 'S'
                and p_in_type_id in ( 'chart',
                                      'calendar' )
            then
                return null;
            when p_in_type_id = 'calendar' then
                return get_calendar_item_data;
            when p_in_type_id = 'list' then
                return get_list_item_data;
            when p_in_type_id = 'clock' then
                return get_clock_item_data;
            when p_in_type_id = 'calendarheatmap' then
                return get_cal_heatmap_item_data;
            when p_in_type_id = 'note' then
                return get_note_item_data(p_in_in_item_ident => p_in_in_item_ident);
            when p_in_type_id = 'chart' then
                return get_chart_item_data(p_in_chart_type => p_in_attribute_01);
            when p_in_type_id = 'badge' then
                return get_badge_item_data;
            when p_in_type_id = 'card' then
                return get_card_item_data;
            when p_in_type_id = 'map' then
                return get_map_item_data;
            when p_in_type_id = 'table' then
                return get_table_item_data;
            when p_in_type_id = 'html' then
                return get_html_item_data(p_in_sample_type => p_in_attribute_01);
            else
                return null;
        end case;
    end;

end;
/
