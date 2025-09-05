let DTClient, inID = 0;
let DTQuote, nPrice = 0,strInvNumber;
const secretKey = "my-secret-key-123";
$(document).ready(function (e) {
    let query = getEncryptParams(document.location.search);

    if(query.qID){
        inID = query.qID;
    }

    $("#btnRejectInvoice").on("click", function (e) { e.preventDefault(); onQuoteStatus("Please confirm quote rejection"); });
    $("#btnAcceptQuote").on("click", function (e) { e.preventDefault(); onUpdateInvoiceStatus("2"); });

    
    $("#btnDownloadInvoice").on("click", function(e) {
        e.preventDefault();
        window.scrollTo({top: 0, behavior: 'instant'});
        generateQuotePDF('divViewInvoce', strInvNumber);
    });
   

   
    SetupProfile();
	
	
	

});

function getEncryptParams(strEncode) {
    strEncode = strEncode.substring(1);
    console.log(strEncode);
    // Decrypt the message
	var qs = decrypt(strEncode);

    qs = qs.split('+').join(' ');

    let params = {},
        tokens,
        re = /[?&]?([^=]+)=([^&]*)/g;

    while (tokens = re.exec(qs)) {
        params[decodeURIComponent(tokens[1])] = decodeURIComponent(tokens[2]);
    }

    return params;
}
////////////////////////////////////////////////////////
//--------------- Page Setup  --------------------/
////////////////////////////////////////////////////////

function SetupProfile() {
    onGetQuote();
}



    let totalPrice = 0;

////////////////////////////////////////////////////////
//--------------- Parcel Orders  -------------------/
////////////////////////////////////////////////////////

function onGetQuote(bType = true) {
    console.log(inID);
    let data = {
        "process": "getQuotes",
        quoteID: inID,
        updateID: appUserID
    };
    console.log(data);
    $.ajax({
        type: "POST",
        beforeSend: function () {
            BlockUI();
        },
        url: "app_data/service.php",
        dataType: "json",
        data: $.param(data),
        success: function (data1) {
            //console.log(data1);
            if(bType){
                onSuccessOnGetQuote(data1);
                $("#divViewInvoce").show();
                $("#divEditInvoice").hide();
                $("#btnSaveInvoice").hide();
                $("#btnDownloadInvoice").show();
            }else{
                onSuccessOnEditQuote(data1);
                $("#divEditInvoice").show();
                $("#divViewInvoce").hide();
                $("#btnSaveInvoice").show();
                $("#btnDownloadInvoice").hide();
            } 
        },
        error: OnError,
        complete: function () {
            UnBlockUI();
        }
    });
}

function onSuccessOnGetQuote(data) {
    console.log(data);
    
    let item = data[0];
    let accommodationItems = data["arAccommodation"] || [];
    let flightItems = data["arFlights"] || [];
    let carHireItems = data["arCarHire"] || [];
    let MiscItems = data["arMiscItem"] || [];
    let totalPrice = 0;

    if (item) {
        // Set header info
        strContactname = item.Name;
        strContactEmail = item.Email;
        $('#invoice-to').val(strContactEmail);
        strInvNumber = padNumber(item.RID);
        $("#lblCmpName").html(item.Name);
        $("#lblCmpAddress").html(item.Address );
        $("#lblCmpProvince").html(item.strProvince + " | " + item.City + " | " + item.Suburb);
        $("#lblContact").html(item.Number);
        $("#lblCmpEmail").html(item.Email);
        $("#lblNote").html(item.Notes);
        $("#lblRef").html(item.RefNumber);
        $("#lblDateToday").html(item.strDateGenerated);
        $("#lblInvDateValid").html(item.strDateValid);
        $("#lblGeneratedBy").html(item.strCreatedBy);
        $("#lblQuotationNo").html(padNumber(item.RID));
        $("#lblQAddress").html(padNumber(item.strQuoteAddress));

        // Clear table
        $("#tblInvPreview").empty();
        let rowHtml;
        let accommodationSubtotal = 0;

        // Add accommodation items
        if (accommodationItems.length > 0) {
            rowHtml = `<tr class="ItemHeader" height="10">
                <td span="8" class="text-center"><b>Accommodation</b></td>
            </tr>`;
            $("#tblInvPreview").append(rowHtml);    
        }
        for (let i = 0; i < accommodationItems.length; i++) {
            try {
                let lineItem = accommodationItems[i];
                let unitPrice = parseFloat(lineItem.Price);
                let lineTotal = (unitPrice * parseInt(lineItem.Nights)) * parseInt(lineItem.Quantity);
                
                rowHtml = `
                    <tr>
                        <td class="no">A${String(i + 1).padStart(2, '0')}</td>
                        <td class="desc">
                            <b>${lineItem.strFacility}</b><br/>
                            <span id="lblContent">${lineItem.Additions}</span>
                        </td>
                        <td class="chkin">${lineItem.strCheckIn}</td>
                        <td class="chkout">${lineItem.strCheckOut}</td>
                        <td class="nights">${lineItem.Nights}</td>
                        <td class="guest">${lineItem.Quantity}</td>
                        <td class="price text-right">R${addSpaceForThousands(addDecimals(unitPrice))}</td>
                        <td class="total text-right">R${addSpaceForThousands(addDecimals(lineTotal))}</td>
                    </tr>
                `;

                $("#tblInvPreview").append(rowHtml);
                accommodationSubtotal += lineTotal;
                totalPrice += lineTotal;
            } catch (err) {
                console.error('Error processing accommodation row:', i, err);
            }
        }
        // Add accommodation subtotal
        if (accommodationItems.length > 0) {
            rowHtml = `
                <tr class="ItemHeader">
                    <td colspan="7" class="text-right">Accomodation Sub-Total</td>
                    <td class="total text-right">R${addSpaceForThousands(addDecimals(accommodationSubtotal))}</td>
                </tr>
            `;
            $("#tblInvPreview").append(rowHtml);
        }

        let flightSubtotal = 0;
        // Add flight items 
        if (flightItems.length > 0) {
            rowHtml = `<tr class="ItemHeader" colspan="8">
                <td class="text-left">Flights</td>
            </tr>`;
            $("#tblInvPreview").append(rowHtml);
        }
        for (let i = 0; i < flightItems.length; i++) {
            try {
                let lineItem = flightItems[i];
                let unitPrice = parseFloat(lineItem.Price);
                let lineTotal = unitPrice * parseInt(lineItem.Quantity);
                
                rowHtml = `
                    <tr>
                        <td class="no">F${String(accommodationItems.length + i + 1).padStart(2, '0')}</td>
                        <td class="desc">
                            <b>${lineItem.strAirline}</b><br/>
                            <span id="lblContent">${lineItem.strFromAirport} to ${lineItem.strToAirport}</span>
                            <span id="lblContent">${lineItem.FlightNotes}</span>
                        </td>
                        <td class="chkin">${lineItem.strFlightDate}</td>
                        <td class="chkout">${lineItem.strFlightDate}</td>
                        <td class="nights">1</td>
                        <td class="guest">${lineItem.Quantity}</td>
                        <td class="price text-right">R${addSpaceForThousands(addDecimals(unitPrice))}</td>
                        <td class="total text-right">R${addSpaceForThousands(addDecimals(lineTotal))}</td>
                    </tr>
                `;

                $("#tblInvPreview").append(rowHtml);
                flightSubtotal += lineTotal;
                totalPrice += lineTotal;
            } catch (err) {
                console.error('Error processing flight row:', i, err);
            }
        }
        // Add flight subtotal
        if (flightItems.length > 0) {
            rowHtml = `
                <tr class="ItemHeader">
                    <td colspan="7" class="text-right">Flights Sub-Total</td>
                    <td class="total text-right">R${addSpaceForThousands(addDecimals(flightSubtotal))}</td>
                </tr>
            `;
            $("#tblInvPreview").append(rowHtml);
        }

        let carHireSubtotal = 0;
        // Add car hire items
        if (carHireItems.length > 0) {
            rowHtml = `<tr class="ItemHeader" colspan="8">
                <td class="text-left">Car Hire</td>
            </tr>`;
            $("#tblInvPreview").append(rowHtml);
        }
        for (let i = 0; i < carHireItems.length; i++) {
            try {
                let lineItem = carHireItems[i];
                let unitPrice = parseFloat(lineItem.Price);
                
                rowHtml = `
                    <tr>
                        <td class="no">C${String(accommodationItems.length + i + 1).padStart(2, '0')}</td>
                        <td class="desc">
                            <b>${lineItem.strVehicleService} : ${lineItem.strVehicle}</b><br/>
                            <span id="lblContent">${lineItem.Details}</span>
                        </td>
                        <td class="chkin">${lineItem.strPickupDate}</td>
                        <td class="chkout">${lineItem.strDropoffDate}</td>
                        <td class="nights">1</td>
                        <td class="guest">1</td>
                        <td class="price text-right">R${addSpaceForThousands(addDecimals(unitPrice))}</td>
                        <td class="total text-right">R${addSpaceForThousands(addDecimals(unitPrice))}</td>
                    </tr>
                `;

                $("#tblInvPreview").append(rowHtml);
                carHireSubtotal += unitPrice;
                totalPrice += unitPrice;
            } catch (err) {
                console.error('Error processing car hire row:', i, err);
            }
        }
        // Add car hire subtotal
        if (carHireItems.length > 0) {
            rowHtml = `
                <tr class="ItemHeader">
                    <td colspan="7" class="text-right">Transport Sub-Total</td>
                    <td class="total text-right">R${addSpaceForThousands(addDecimals(carHireSubtotal))}</td>
                </tr>
            `;
            $("#tblInvPreview").append(rowHtml);
        }

        // Process Misc Items
        let itemMiscSubtotal = 0;
        if (MiscItems.length > 0) {
            rowHtml = `<tr class="ItemHeader" colspan="8">
                <td class="text-left">Miscellaneous</td>
            </tr>`;
            $("#tblInvPreview").append(rowHtml);
        }
        for (let i = 0; i < MiscItems.length; i++) {
            try {   
                let lineItem = MiscItems[i];
                let unitPrice = parseFloat(lineItem.Price);
                let lineTotal = (unitPrice * parseInt(lineItem.Nights)) * parseInt(lineItem.Quantity);
                rowHtml = `
                <tr>
                    <td class="no" style="border: 1px solid #c5c5c5;">M${String(i + 1).padStart(2, '0')}</td>
                    <td class="desc" style="border: 1px solid #c5c5c5;">
                        <b>${lineItem.Details}</b>
                    </td>
                    <td class="chkin" style="border: 1px solid #c5c5c5;">${lineItem.strDateFrom}</td>
                    <td class="chkout" style="border: 1px solid #c5c5c5;">${lineItem.strDateTo}</td>
                    <td class="nights" style="border: 1px solid #c5c5c5;">${lineItem.Nights}</td>
                    <td class="guest" style="border: 1px solid #c5c5c5;">${lineItem.Quantity}</td>
                    <td class="price text-right" style="border: 1px solid #c5c5c5;">R${addSpaceForThousands(addDecimals(unitPrice))}</td>
                    <td class="total text-right" style="border: 1px solid #c5c5c5;">R${addSpaceForThousands(addDecimals(lineTotal))}</td>
                </tr>`;

            $("#tblInvPreview").append(rowHtml);
            //itemMiscSubtotal += price;
            //console.log(lineTotal)
            totalPrice += lineTotal;
            } catch (err) {
                console.error('Error processing car hire row:', i, err);
            }
                
        }
        // Update totals with error handling
        try {
            const subtotal = totalPrice;
            const tax = subtotal * 0.15; // Calculate 15% tax
            const grandTotal = subtotal + tax;

            $("#lblSubTotal").html(`R${addSpaceForThousands(addDecimals(subtotal))}`);
            $("#lblTax").html(`R${addSpaceForThousands(addDecimals(tax))}`); 
            $("#lblGrandTotal").html(`R${addSpaceForThousands(addDecimals(grandTotal))}`);
        } catch (err) {
            console.error('Error updating totals:', err);
        }
    }
}



function onUpdateInvoiceStatus(inStatus) {

    let o = {
        "process": "invoiceStatus",
        InvoiceID: inID,
        nStatusID: inStatus,
        updateID: -1
    };


    console.log(o);

    $.ajax({
        type: "POST",
        url: "app_data/service.php",
        data: $.param(o),
        dataType: "json",
        success: function (data1) {
            let data = data1[0];
            console.log(data);
            if (data.flag) {
                Swal.fire(
                    '' + data.title + '',
                    '' + data.msg + '',
                    '' + data.type + ''
                );
                $('#mdlStatus').modal('toggle');
                populateList(true);
            } else {
                showToast(data.type, 'tr', data.msg, data.title);
            }
        },
        error: OnError
    });
}


function onQuoteStatus(strSelection) {

    Swal.fire({
        title: strSelection,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Reject Quotation',
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#3085d6',
        allowOutsideClick: false,
    }).then((result) => {
        if (result.value) {
            onUpdateInvoiceStatus("2")
        } else {
            console.log("Cancel");
        }
    });
}