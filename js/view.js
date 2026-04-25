// display popup
async function displayPopup(){
    // add loader phrases
    let loaderSentences = getLoaderSentences();
    let start = Math.floor(Math.random() * loaderSentences.length);

    let updateSentence = (popup) => {
        popup.find(".loader_sentence").html(loaderSentences[start]);
        start = (start + 1) % loaderSentences.length;
    };

    let interval;

    await $.get(browser.runtime.getURL("html/popup.html"), (popupHTML) => {
        let popup = $(popupHTML);
        
        // sentence event
        updateSentence(popup);
        interval = setInterval( () => updateSentence(popup), 2000); //2seconds sleep

        $("body").css("overflow", "hidden");
        popup.find("#popup_close").click(() => {
            popup.remove();
            $("body").css("overflow", "auto");
        });
        popup.find(".popup_icon").attr("src", browser.runtime.getURL("icons/icon.png"));
        $("body").prepend(popup);
    });

    return interval;
}

// update popup with info after retrieving it
function updatePopup(serialTitle, scopusInfo, icoreInfo){

    $.get(browser.runtime.getURL("html/popup_body.html"), (html) => {
        let popupBody = $(html);

        // Scopus section
        if(scopusInfo["error"]){
            popupBody.find("#scopus_error_text").html(
                scopusInfo["error"]? scopusInfo["error"] : "");
        }

        if (scopusInfo["warning"]){
            popupBody.find("#scopus_warning_text").html(
                scopusInfo["warning"]? scopusInfo["warning"] : "");
        }

        if (scopusInfo["type"] && scopusInfo["title"]){
            popupBody.find("#title_div").html(
                `<b>${capitalize(scopusInfo["type"]) + ":"}</b> ${scopusInfo["title"]}`
            );
        }

        if (scopusInfo["publisher"]){
            popupBody.find("#publisher_div").html(
                `<b>Publisher:</b> ${capitalize(scopusInfo["publisher"])}`
            );
        }

        // create table for citescore scopusInfo
        if (scopusInfo["citescore"]){
            let citescoreInfo = scopusInfo["citescore"];
            let NowYear = scopusInfo["NowYear"];
            let PublicationYear = scopusInfo["PublicationYear"] || "N/A";
            let tableHTML = `
                <table class = "cite_table">
                    <tr class = "cite_header">
                        <th class = "cite_header_cell">Subject Area</th>
                        <th class = "cite_header_cell">Latest (${NowYear})</th>
                        <th class = "cite_header_cell">Pub. Year (${PublicationYear})</th>
                    </tr>
            `;

            for (let key in citescoreInfo) {
                NowRank = citescoreInfo[key]["now"] ? citescoreInfo[key]["now"]["rank"] : "N/A";
                PubRank = citescoreInfo[key]["year"] ? citescoreInfo[key]["year"]["rank"] : "N/A";
                NowQuartile = citescoreInfo[key]["now"] ? citescoreInfo[key]["now"]["quartile"] : "N/A";
                PubQuartile = citescoreInfo[key]["year"] ? citescoreInfo[key]["year"]["quartile"] : "N/A";
                tableHTML += `
                    <tr class = "cite_row">
                        <td class = "cite_cell">${key}</td>
                        <td class = "cite_cell"><span class = "${NowQuartile == "N/A" ? "" : "quartile " + NowQuartile}">${NowQuartile}</span>(#${NowRank})</td>
                        <td class = "cite_cell"><span class = "${PubQuartile == "N/A" ? "" : "quartile " + PubQuartile}">${PubQuartile}</span>(#${PubRank})</td>
                    </tr>
                `;
            }

            tableHTML += `</table>`;
            popupBody.find("#citescore_div").html(tableHTML);
        }

        // ICORE section

        if (icoreInfo && Object.keys(icoreInfo).length > 0){
            popupBody.find("#conf_div").append(
                `<b> ICORE Search </b> <hr>`
            );
        }

        if(icoreInfo["error"]){
            popupBody.find("#icore_error_text").html(
                icoreInfo["error"]? icoreInfo["error"] : "");
        }

        if (icoreInfo["warning"]){
            popupBody.find("#icore_warning_text").html(
                icoreInfo["warning"]? icoreInfo["warning"] : "");
        }

        if (icoreInfo["rank"]){
            popupBody.find("#conf_div").append(
                `<b>Conference:</b> ${icoreInfo["title"]}, ${icoreInfo["acronym"]} <br>
                 <b>Ranking:</b> ${icoreInfo["rank"]}`
            );
        }

        // View more section

        if(scopusInfo["scopusLink"]){
            popupBody.find("#view_more_scopus").html(
                `<a class="view_more_link" href="${scopusInfo["scopusLink"]}" target="_blank">View Scopus</a>`
            );
        }

        if(icoreInfo["icoreLink"]){
            popupBody.find("#view_more_icore").html(
                `<a class="view_more_link" href="${icoreInfo["icoreLink"]}" target="_blank">View ICORE</a>`
            );
        }

        // sanitize serialTitle
        serialTitle = sanitizeTitle(serialTitle);
        let title_acronym = extractAcronym(serialTitle);
        serialTitle = title_acronym.title;

        if (serialTitle){
            
            popupBody.find("#search_scimago").html(
                `<a class="view_more_link" href=https://www.scimagojr.com/journalsearch.php?q=${encodeURIComponent(serialTitle)} target="_blank">Search Scimago</a>`
            );
            popupBody.find("#search_google").html(
                `<a class="view_more_link" href=https://www.google.com/search?q=${encodeURIComponent(serialTitle)} target="_blank">Search Google</a>`
            );
        }
       
        $(".popup_body").html($(popupBody));

    });
}