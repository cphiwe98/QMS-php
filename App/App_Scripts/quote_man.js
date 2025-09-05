let DTClient, inID = 0;
let DTQuote, nPrice = 0,strInvNumber;
const secretKey = "my-secret-key-123";
$(document).ready(function (e) {
    checkSession();
    let query = getEncryptParams(document.location.search);

    // console.log(query);
    if(query.qID){
        inID = query.qID;
    }


    // Parcel Order
    $("#btnSaveQuote").on("click", function (e) { e.preventDefault(); saveQuote(); });
    $("#btnPreviewInvoice").on("click", function (e) { e.preventDefault(); onClickPreviewInvoice(); });
    $("#btnDownloadInvoice").on("click", function(e) {
        e.preventDefault();
        window.scrollTo({top: 0, behavior: 'instant'});
        generateQuotePDF('divViewInvoce', strInvNumber);
    });
    //Pricing calculations
    $("#btnEditinvoice").on("click", function (e) { e.preventDefault(); 
        onUpdateView(false);
        onSuccessOnGetQuote(arrInvData); 
    });

    $("#btnClosePreview").on("click", function (e) { e.preventDefault(); onCloseModal(); });
    $("#btnPreviewQuote").on("click", function (e) { e.preventDefault(); 
        onUpdateView(true);
        onSuccessOnEditQuote(arrInvData); 
     });
     $("#btnSendQuote").on("click", function (e) { e.preventDefault(); sendInvoice(); });
     $("#btnUploadDocument").on("click", function (e) { e.preventDefault(); onClickUploadDocument(); });
     $("#btnConvertInvoice").on("click", function (e) { e.preventDefault(); confirmQuoteToInvoiceConversion(); });

    $('.geoAddress').on('focusout', function (e) {
        e.preventDefault();
        GEOSelectAddress(this);
    });
    SetupProfile();
	
	
	
    handleFormAddition();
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
    cbLookup(3, "cbPType", false, " Type");
    cbLookup(1,"Province",true," Province");
    cbLookup(37,"QAddress",true," Address");
    onGetQuote();
    tblTravelDocs();
    cbLookup(26,'cbdocType',false,'Type');
    cbLookup(20,'cbInvStatus',false,'Status');
    getCombo("lkp_documents","RID","format","cbdocFormat",false,"Document Format");
}


////////////////////////////////////////////////////////
//--------------- Parcel Order  -------------------/
////////////////////////////////////////////////////////

    function randomId() {
        const uint32 = window.crypto.getRandomValues(new Uint32Array(1))[0];
        return uint32.toString(16);
    }

    var nItemNumber = 0;
    function saveQuote() {
        // Validate accommodation details
        for (var i = 0; i < arrFacility.length; i++) {
            if (arrFacility[i].value == '0' ||
                arrCheckIn[i].value == '' ||
                arrCheckOut[i].value == "" ||
                arrNights[i].value == "" ||
                arrPrice[i].value == ' ') {
                showToast('warning', 'tr', "Please ensure that all quotation details are filled in for each", "Missing Item info");
                return;
            }
        }

        // Get accommodation items
        let accommodationItems = [];
        for (var i = 0; i < arrFacility.length; i++) {
            accommodationItems.push({
                "Facility": arrFacility[i].value,
                "CheckIn": arrCheckIn[i].value,
                "CheckOut": arrCheckOut[i].value,
                "Nights": arrNights[i].value,
                "Price": arrPrice[i].value,
                "Additions": arrExtras[i].value,
                "Quantity": arrQuantity[i].value
            });
        }

        // Get flight items
        let flightItems = [];
        $('.divFlights').each(function() {
            flightItems.push({
                "Airline": $(this).find('.inAirline').val(),
                "FromAirport": $(this).find('.inFromAirport').val(),
                "ToAirport": $(this).find('.inToAirport').val(),
                "DepartureDate": $(this).find('.inDepartureDate').val(),
                "FlightPrice": $(this).find('.inFlightPrice').val(),
                "Passengers": $(this).find('.inPassengers').val(),
                "FlightNotes": $(this).find('.inFlightNotes').val()
            });
        });

        // Get car hire items  
        let carHireItems = [];
        $('.divCarHire').each(function() {
            carHireItems.push({
                "VehicleService": $(this).find('.inVehicleService').val(),
                "VehicleType": $(this).find('.inVehicleType').val(),
                "PickupDate": $(this).find('.inPickupDate').val(),
                "DropoffDate": $(this).find('.inDropoffDate').val(),
                "Price": $(this).find('.inCarHirePrice').val(),
                "Details": $(this).find('.inDetails').val()
            });
        });

        // Get misc items
        let miscItems = [];
        $('.divMiscItem').each(function() {
            miscItems.push({
                "Description": $(this).find('.inDescription').val(),
                "DateFrom": $(this).find('.inDateFrom').val(),
                "DateTo": $(this).find('.inDateTo').val(),
                "ItemDays": $(this).find('.inItemDays').val(),
                "ItemQty": $(this).find('.inItemQty').val(),
                "ItemPrice": $(this).find('.inItemPrice').val()
            });
        });

        let o = {
            "process": "upsertQuotation",
            //Collection details
            nQuoteID: inID,
            txtName: $("#txtName").val(),
            txtNumber: $("#txtNumber").val(), 
            txtEmail: $("#txtEmail").val(),
            txtAddress: $("#txtAddress").val(),
            cbProvince: $("#cbProvince").val(),
            txtCity: $("#txtCity").val(),
            txtSuburb: $("#txtSuburb").val(),
            txtPostal: $("#txtPostal").val(),

            cbQuotationAddress: $("#cbQuotationAddress").val(),
            txtRefNumber: $("#txtRefNumber").val(),
            txtDateGenerated: $("#txtDateGenerated").val(),
            txtDateValid: $("#txtDateValid").val(),

            accommodationItems: JSON.stringify(accommodationItems),
            flightItems: JSON.stringify(flightItems),
            carHireItems: JSON.stringify(carHireItems),
            miscItems: JSON.stringify(miscItems),
            txtQuotationNotes: $("#txtQuotationNotes").val(),
            grandTotal: totalPrice,
            updateBy: appUserID
        };

        console.log(o);
        $.ajax({
            type: "POST", 
            url: "app_data/service.php",
            data: $.param(o),
            dataType: "json",
            beforeSend: function () {
                $("#mdlLoading").modal('show');
                BlockUI();
            },
            success: function (data) {
                if (data.flag == "true") {
                    Swal.fire(
                        '' + data.title + '',
                        '' + data.msg + '',
                        '' + data.type + ''
                    );

                    onGetQuote();
                } else {
                    showToast(data.type, 'tr', data.msg, data.title);
                }
            },
            error: OnError,
            complete: function () {
                $("#mdlLoading").modal('hide');
                UnBlockUI();
            }
        });
    }


    function itemList() {
        var itemObj = {};
        var arrItems = new Array();



        for (var i = 0; i < arrFacility.length; i++) {

            itemObj["Facility"] = arrFacility[i].value;
            itemObj["CheckIn"] = arrCheckIn[i].value;
            itemObj["CheckOut"] = arrCheckOut[i].value;
            itemObj["Nights"] = arrNights[i].value;
            itemObj["Price"] = arrPrice[i].value;
            itemObj["Quantity"] = arrQuantity[i].value;
            arrItems.push(itemObj);
            itemObj = {};

        }

        return arrItems;
    }

////////////////////////////////////////////////////////
//--------------- Parcel Orders  -------------------/
////////////////////////////////////////////////////////

    function onClickPreviewInvoice() {

        let bChecker = false;

        if ($("#txtContactName").val() == " "  || $("#txtContactNumber").val() == " "
            || $("#cbService").val() == "0"  || $("#txtContactEmail").val() == " "
        ) {
            showToast('info', 'tr', "Please ensure that client details are entered", "Client Details");
            return;
        }

        if ($("#cbdCity").val() == "0" ) {
        showToast('info', 'tr', "Please ensure that delivery city is selected to determine price", "Destination City");
        return;
    }


        for (var i = 0; i < arrType.length; i++) {
            if (arrType[i].value == "0"  || arrWeight[i].value == " "
                || arrLength[i].value == " "  || arrContent[i].value == "0"|| arrQuantity[i].value == "0"
            ) {
                showToast('warning', 'tr', "Please ensure that invoice items are defined", "Quotation Items");
                bChecker = true;
                break;
            }
        
        }

        if(bChecker)
            return;

        let d = new Date();

        onCalculatePricing();

        // Current date
        let day = d.getDate();
        let month = d.getMonth() + 1; // Months are zero-based
        let year = d.getFullYear();

        let curDate = day + ' / ' + (month < 10 ? '0' : '') + month + ' / ' + year;

        // Valid date (14 days later)
        d.setDate(d.getDate() + 14);
        let futureDay = d.getDate();
        let futureMonth = d.getMonth() + 1;
        let futureYear = d.getFullYear();

        let validDate = futureDay + ' / ' + (futureMonth < 10 ? '0' : '') + futureMonth + ' / ' + futureYear;


        $("#tblInvPreview").html("");
        //console.log(curDate)
        $("#lblCmpName").html($("#txtContactName").val());
        $("#lblCmpAddress").html($("#txtcAddress").val() + " | " + $('#cbcProvince option:selected').text() + " | " + $('#cbcCity option:selected').text());
        $("#lblCmpEmail").html($("#txtContactEmail").val());
        $("#lblNote").html($("#txtInvoiceNotes").val())
        $("#lblDateToday").html(curDate);
        $("#lblInvDateValid").html(validDate);
        $("#mdlInvoice").modal('show');
        $("#lblServiceType").html($("#cbService  option:selected").text());
        invoiceItmes();

        $("#btnSaveQuote").removeClass("hidden");
    }

    let totalPrice = 0;
    function invoiceItmes() {

        var arrParcel = new Array();
        let lineTotal = 0;
        var arrType = document.getElementsByClassName("inType");
        var arrLength = document.getElementsByClassName("inLength");
        var arrWidth = document.getElementsByClassName("inWidth");
        var arrHeight = document.getElementsByClassName("inHeight");
        var arrWeight = document.getElementsByClassName("inWeight");
        var arrContent = document.getElementsByClassName("inContent");
        var arrQuantity = document.getElementsByClassName("inQuantity");
        var arrPrice = document.getElementsByClassName("inPrice");


        for (var i = 0; i < arrType.length; i++) {
            lineTotal = 0;
            var selectedType = arrType[i].options[arrType[i].selectedIndex];
            var selectedContent = arrContent[i].options[arrContent[i].selectedIndex];
            var selectedType = selectedType.textContent;
            var selectedContent = selectedContent.textContent;
            lineTotal = parseFloat(arrPrice[i].value);
            $("#tblInvPreview").append(
                '<tr><td class="no">0' + parseInt(i + 1) + '</td> ' +

                '<td>' +
                '  <h3>' + selectedType + '</h3>' +
                '  <span id="lblContent">' + selectedContent + '</span>' +
                '  <span id="lblContent">. Possible weight : ' + arrWeight[i].value + 'kg</span>' +
                '</td>' +
                ' <td class="unit">R' + addSpaceForThousands(addDecimals(parseFloat(arrPrice[i].value/arrQuantity[i].value))) + '</td>' +
                '<td class="qty">' + arrQuantity[i].value + '</td> ' +
                '<td class="total">R' + addSpaceForThousands(addDecimals(lineTotal)) + '</td></tr>'
            );

            totalPrice += parseFloat(lineTotal);
        }

        let vat = totalPrice * 0.15; // Calculate 15% VAT
        $("#lblSubTotal").html('R' + addSpaceForThousands(addDecimals(totalPrice)));
        $("#lblVAT").html('R' + addSpaceForThousands(addDecimals(vat))); // Add VAT line
        $("#lblGrandTotal").html('R' + addSpaceForThousands(addDecimals(totalPrice + vat))); // Add VAT to total

        return arrParcel;
    }


////////////////////////////////////////////////////////
//--------------- Travel Quotes   ---------------------/
////////////////////////////////////////////////////////
let arrInvData = [];

function onUpdateView(bType) {
    if(bType){
        $("#divViewInvoce").show();
        $("#divEditInvoice").hide();
        $("#btnSaveInvoice").hide();
        $("#btnPreviewQuote").hide();
        $("#btnDownloadInvoice").show();
    }else{
        $("#divEditInvoice").show();
        $("#divViewInvoce").hide();
        $("#btnSaveInvoice").show();
        $("#btnPreviewQuote").show();
        $("#btnDownloadInvoice").hide();
    } 
}

function onGetQuote(bType = true) {
    //console.log(inID);
    let data = {
        "process": "getQuotes",
        quoteID: inID,
        updateID: appUserID
    };
    //console.log(data);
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
            arrInvData = data1;
            onSuccessOnGetQuote(arrInvData);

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
        let strPrefix = ""
        item.Status == 2 ? strPrefix = "SO" : strPrefix = "Quotation";
        strInvNumber = strPrefix+padNumber(item.RID);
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
        $("#lblQuotationNo").html(strInvNumber);
        $("#lblQAddress").html(padNumber(item.strQuoteAddress));

        // Clear table
        $("#tblInvPreview").empty();
        let rowHtml;
        let accommodationSubtotal = 0;

        // Add accommodation items
        if (accommodationItems.length > 0) {
            rowHtml = `<tr class="ItemHeader" height="10">
                <td span="8" class="text-center"><b>Acc</b></td>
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
                <td class="text-left">Fli</td>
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
                <td class="text-left">Car</td>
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
                <td class="text-left">Mis</td>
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

    loadTravelDoc() ;
}

function onSuccessOnEditQuote(data) {
    console.log(data);
    let item = data[0];
    let accommodationItems = data["arAccommodation"] || [];
    let flightItems = data["arFlights"] || [];
    let carHireItems = data["arCarHire"] || [];
    let MiscItems = data["arMiscItem"] || [];

    if (item) {
        console.log(item);
        inID = item.RID;
        strInvNumber = 'Quote_' + padNumber(item.RID);
        
        $("#txtName").val(item.Name);
        $("#txtNumber").val(item.Number);
        $("#txtEmail").val(item.Email);
        $("#txtAddress").val(item.Address);
        $("#cbProvince").val(item.Province).change(); 
        $("#txtCity").val(item.City);
        $("#txtSuburb").val(item.Suburb);
        $("#txtPostal").val(item.Postal);

        // Quotation Details
        $("#cbQuotationAddress").val(item.QuoteAddress).change();
        $("#txtRefNumber").val(item.RefNumber); 
        $("#txtDateGenerated").val(item.DateGenerated);
        $("#txtDateValid").val(item.DateValid);
        $("#txtMarkUp").val(0);

        
        // Clear existing parcels
        $("#formParcelSettings").html("");

        // Add accommodations
        if (accommodationItems.length > 0) {
            rowHtml = `<tr class="ItemHeader" height="10">
                <td span="8" class="text-center"><b>Accommodation</b></td>
            </tr>`;
            $("#formParcelSettings").append(rowHtml);    
        }
        accommodationItems.forEach((acc, i) => {

            let newID = randomId();
            let a = 'cdA_' + newID;

            const accommodationForm = `
            <div class="row divItems mt-3">
                <div class="row">
                    <div class="col-md-4 mb-3">
                        <label for="${a}">Facility</label>
                        <select class="form-select inFacility" id="${a}" name="${a}"></select>
                    </div>
                    <div class="col-md-4">
                        <label for="txtCheckIn">Check In Date</label>
                        <div class="input-group input-group-merge">
                            <input type="text" name="txtCheckIn" value="${acc.CheckIn}" placeholder="Check-In" class="form-control date_only inCheckIn">
                            <span class="input-group-text"><i class="fa fa-calendar-check-o"></i></span>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <label for="txtCheckOut">Check Out Date</label>
                        <div class="input-group input-group-merge">
                            <input type="text" name="txtCheckOut" value="${acc.CheckOut}" placeholder="Check-Out" class="form-control date_only inCheckOut">
                            <span class="input-group-text"><i class="fa fa-calendar-minus-o"></i></span>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <label for="txtNights">Number of Nights</label>
                        <div class="input-group input-group-merge">
                            <input type="number" name="txtNights" value="${acc.Nights}" placeholder="Nights" class="form-control inNights">
                            <span class="input-group-text">#</span>
                        </div>
                    </div>
                    <div class="col-md-4 mb-3">
                        <label for="txtPrice">Price</label>
                        <div class="input-group input-group-merge">
                            <input type="number" name="txtPrice" value="${acc.Price}" placeholder="Price" class="form-control inPrice">
                            <span class="input-group-text">R</span>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <label for="txtQuantity">Number of People</label>
                        <div class="input-group input-group-merge">
                            <input type="number" name="txtQuantity" value="${acc.Quantity}" placeholder="Guests" class="form-control inQuantity">
                            <span class="input-group-text">#</span>
                        </div>
                    </div>
                    <div class="col-md-6 mb-5">
                        <label class="form-label">Accommodation Additions</label>
                        <input type="text" class="form-control inExtras" value="${acc.Additions}" placeholder="Add accommodation">
                    </div>
                    <div class="col-md-12 mb-3">
                        <button class="btn btn-sm btn-danger remove-form"><i class="fa fa-trash"></i>&nbsp; Remove</button>
                    </div>
                </div>
                <hr>
            </div>`;
        
            $('#formParcelSettings').append(accommodationForm);
            getCombo("vwfacility", "RID", "Name", a, false, " Facility");
            initializeDateElement();
            // Set selected values after dropdowns are populated
            setTimeout(() => {
                $(`#${a}`).val(acc.FacilityID).trigger('change');
            }, 100);

        });

        // Add flights
        if (flightItems.length > 0) {
            rowHtml = `<tr class="ItemHeader" height="10">
                <td span="8" class="text-center"><b>Flights</b></td>
            </tr>`;
            $("#formParcelSettings").append(rowHtml);    
        }
        flightItems.forEach((flight, i) => {
            
            let newID = randomId();
            let a = 'cdA_' + newID;
            let b = 'cdB_' + newID;
            let c = 'cdC_' + newID;

            const flightForm = `
            <div class="row divFlights mt-3">
                <div class="row">
                    <div class="col-md-4 mb-3">
                        <label for="${a}">Airline</label>
                        <select class="form-select inAirline" id="${a}" name="cbAirline"></select>
                    </div>
                    <div class="col-md-4 mb-3">
                        <label for="${b}">Departure AirPort</label>
                        <select class="form-select inAirport inFromAirport" id="${b}"></select>
                    </div>
                    <div class="col-md-4 mb-3">
                        <label for="${c}">Destination AirPort</label>
                        <select class="form-select inAirport inToAirport" id="${c}"></select>
                    </div>
                    <div class="col-md-4">
                        <label for="txtDepartureDate">Departure Date</label>
                        <div class="input-group input-group-merge">
                            <input type="text" value="${flight.FlightDate}" name="txtDepartureDate" placeholder="Departure Date" class="form-control date_only inDepartureDate">
                            <span class="input-group-text"><i class="fa fa-plane"></i></span>
                        </div>
                    </div>
                    <div class="col-md-4 mb-3">
                        <label for="txtPassengers">Number of Passengers</label>
                        <div class="input-group input-group-merge">
                            <input type="number" value="${flight.Quantity}" name="txtPassengers" placeholder="Passengers" class="form-control inPassengers">
                            <span class="input-group-text">#</span>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <label for="txtFlightPrice">Flight Price</label>
                        <div class="input-group input-group-merge">
                            <input type="number" value="${flight.Price}" name="txtFlightPrice" placeholder="Price" class="form-control inFlightPrice">
                            <span class="input-group-text">R</span>
                        </div>
                    </div>
                    <div class="col-md-12 mb-5">
                        <label class="form-label">Flight Additions</label>
                        <input type="text" value="${flight.FlightNotes}" class="form-control inFlightNotes" placeholder="Add flight notes">
                    </div>
                    <div class="col-md-12 mb-3">
                        <button class="btn btn-sm btn-danger remove-form"><i class="fa fa-trash"></i>&nbsp; Remove</button>
                    </div>
                </div>
                <hr>
            </div>`;
        $('#formParcelSettings').append(flightForm);
        cbLookup(35, a, false, " Airline");
        cbLookup(36, b, false, " Airport");
        cbLookup(36, c, false, " Airport");
        setTimeout(() => {
                $(`#${a}`).val(flight.AirlineID).trigger('change');
                $(`#${b}`).val(flight.FromAirportID).trigger('change');
                $(`#${c}`).val(flight.ToAirportID).trigger('change');
            }, 100);
        });

        // Add car hire items
        if (carHireItems.length > 0) {
            rowHtml = `<tr class="ItemHeader" height="10">
                <td span="8" class="text-center"><b>Car Hire</b></td>
            </tr>`;
            $("#formParcelSettings").append(rowHtml);    
        }
        carHireItems.forEach((car, i) => {
            
            let newID = randomId();
            let a = 'cdA_' + newID;
            let b = 'cdB_' + newID;
            const carHireForm = `
            <div class="row divCarHire mt-3">
                <div class="row">
                    <div class="col-md-4 mb-3">
                        <label for="${a}">Vehicle Service</label>
                        <select class="form-select inVehicleService" id="${a}" name="${a}"></select>
                    </div>
                    <div class="col-md-4 mb-3">
                        <label for="${b}">Vehicle Type</label>
                        <select class="form-select inVehicleType" id="${b}" name="${b}"></select>
                    </div>
                    <div class="col-md-4">
                        <label for="txtPickupDate">Pickup Date</label>
                        <div class="input-group input-group-merge">
                            <input type="text" value="${car.PickupDate}" name="txtPickupDate" placeholder="Pickup Date" class="form-control date_only inPickupDate">
                            <span class="input-group-text"><i class="fa fa-car"></i></span>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <label for="txtDropoffDate">DropOff Date</label>
                        <div class="input-group input-group-merge">
                            <input type="text" value="${car.DropoffDate}" name="txtDropoffDate" placeholder="Dropoff Date" class="form-control date_only inDropoffDate">
                            <span class="input-group-text"><i class="fa fa-car"></i></span>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <label for="txtCarHirePrice">Car Hire Price</label>
                        <div class="input-group input-group-merge">
                            <input type="number" value="${car.Price}" name="txtCarHirePrice" placeholder="Price" class="form-control inCarHirePrice">
                            <span class="input-group-text">R</span>
                        </div>
                    </div>
                    <div class="col-md-4 mb-3">
                        <label for="txtDetails">Details</label>
                        <div class="input-group input-group-merge">
                            <input type="text" value="${car.Details}" name="txtDetails" placeholder="Details" class="form-control inDetails">
                        </div>
                    </div>
                    <div class="col-md-12 mb-3">
                        <button class="btn btn-sm btn-danger remove-form"><i class="fa fa-trash"></i>&nbsp; Remove</button>
                    </div>
                </div>
                <hr>
            </div>`;
            $('#formParcelSettings').append(carHireForm);
            cbLookup(34, a, false, " Vehicle Service");
            cbLookup(33, b, false, " Vehicle Type");
            initializeDateElement();
            setTimeout(() => {
                    $(`#${a}`).val(car.VehicleServiceID).trigger('change');
                    $(`#${b}`).val(car.VehicleID).trigger('change');
            }, 100);
        });

        // Add misc items
         // Add car hire items
         if (MiscItems.length > 0) {
            rowHtml = `<tr class="ItemHeader" height="10">
                <td span="8" class="text-center"><b>Miscellenious</b></td>
            </tr>`;
            $("#formParcelSettings").append(rowHtml);    
        }
        MiscItems.forEach((misc, i) => {
            

            const miscItemForm = `
            <div class="row divMiscItem mt-3">
                <div class="row">
                    <div class="col-md-4 mb-3">
                        <label for="txtDetails">Line Description</label>
                        <div class="input-group input-group-merge">
                            <input type="text" value="${misc.Details}" name="txtDetails" placeholder="Details" class="form-control inDescription">
                        </div>
                    </div>
                    <div class="col-md-4">
                        <label for="txtPickupDate">Date From</label>
                        <div class="input-group input-group-merge">
                            <input type="text" value="${misc.DateFrom}" name="txtPickupDate" placeholder="Pickup Date" class="form-control date_only inDateFrom">
                            <span class="input-group-text"><i class="fa fa-calendar"></i></span>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <label for="txtDropoffDate">Date till</label>
                        <div class="input-group input-group-merge">
                            <input type="text" value="${misc.DateTo}" name="txtDropoffDate" placeholder="Dropoff Date" class="form-control date_only inDateTo">
                            <span class="input-group-text"><i class="fa fa-calendar"></i></span>
                        </div>
                    </div>
                     <div class="col-md-4 mb-3">
                        <label for="txtCarHirePrice">Days</label>
                        <div class="input-group input-group-merge">
                            <input type="number" value="${misc.Nights}" placeholder="Days" class="form-control inItemDays">
                            <span class="input-group-text">#</span>
                        </div>
                    </div>
                     <div class="col-md-4 mb-3">
                        <label for="txtCarHirePrice">Quantity</label>
                        <div class="input-group input-group-merge">
                            <input type="number" value="${misc.Quantity}" placeholder="Quantity" class="form-control inItemQty">
                            <span class="input-group-text">#</span>
                        </div>
                    </div>
                    <div class="col-md-4 mb-3">
                        <label for="txtCarHirePrice">Item Price</label>
                        <div class="input-group input-group-merge">
                            <input type="number" value="${misc.Price}" placeholder="Price" class="form-control inItemPrice">
                            <span class="input-group-text">R</span>
                        </div>
                    </div>
                    
                    <div class="col-md-12 mb-3">
                        <button class="btn btn-sm btn-danger remove-form"><i class="fa fa-trash"></i>&nbsp; Remove</button>
                    </div>
                </div>
                <hr>
            </div>`;
            $('#formParcelSettings').append(miscItemForm);
            initializeDateElement();
        });
    }
}


function onUpdateStatus(nInvoice) {
    cbLookup(20, "cbInvStatus", false, " Status");
    cID = nInvoice;
    $("#mdlStatus").modal('show', {
        //backdrop: 'static',
        keyboard: false
    });
}

function onUpdateInvoiceStatus() {

    if ($("#cbInvStatus").val() == "0") {
        showToast('warning', 'tr', "Please select status", "Status missing");
        return;
    }
    let o = {
        "process": "invoiceStatus",
        InvoiceID: cID,
        nStatusID: $("#cbInvStatus").val(),
        updateID: appUserID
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

function onClickDelete(nID) {
    Swal.fire({
        title: 'Do you want to delete invoice : Inv' + padNumber(nID) + ' ?',
        showDenyButton: true,
        showCancelButton: true,
        confirmButtonText: 'Yes',
        denyButtonText: `Don't Delete`,
    }).then((result) => {
        /* Read more about isConfirmed, isDenied below */
        if (result.value) {
            deleteInvoice(nID);
        } else {
            Swal.fire('Invoice delete canceled', '', 'info')
        }
    })
}


function sendInvoice() {
    var strLink = "qID="+inID;
    let data = {
        LinkID : encrypt(strLink),
        strToName: strContactname,
        strToEmail: $('#invoice-to').val(),
        strSubject: $('#invoice-subject').val(),
        updateID: appUserID,
        "process": "sendNewQuote"
    };
    //console.log(strLink,decrypt(encrypt('qID'+inID)),inID,data);

    $.ajax({
        type:"POST",
        beforeSend: function () {
            BlockUI();
        },
        url:loginURL,
        dataType: "json",
        data: $.param(data),
        success: function (data) {
            //let data = data1[0];
            console.log(data);
            if(data.flag){
                Swal.fire(
                    ''+data.title+'',
                    ''+data.msg+'',
                    ''+data.type+''
                );
            }else {
                showToast(data.type,'tr',data.msg,data.title);
            }
        },
        error: OnError,
        complete: function () {
            UnBlockUI();
        }
    });
}

function confirmQuoteToInvoiceConversion(quoteId) {
    Swal.fire({
        title: 'Convert to Invoice?',
        text: "Are you sure you want to convert this quotation to an invoice? This action cannot be undone.",
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, convert it!',
        cancelButtonText: 'No, cancel',
        allowOutsideClick: false
    }).then((result) => {
        console.log(result);
        if (result.value) {
            convertQuoteToInvoice();
        }
    });
}

function convertQuoteToInvoice() {
    let data = {
        nQutID : inID,
        nStatus: 0,
        nUpdateID: appUserID,
        "process": "convertQuoteToInvoice"
    };

    $.ajax({
        type:"POST",
        beforeSend: function () {
            BlockUI();
        },
        url:loginURL,
        dataType: "json",
        data: $.param(data),
        success: function (data1) {
            
            let data = data1[0];
            console.log(data);
            if(data.flag){
                Swal.fire(
                    ''+data.title+'',
                    ''+data.msg+'',
                    ''+data.type+''
                );
            }else {
                showToast(data.type,'tr',data.msg,data.title);
            }
        },
        error: OnError,
        complete: function () {
            UnBlockUI();
        }
    });
}
////////////////////////////////////////////////////////
//--------------- Travel Quotes   ---------------------/
////////////////////////////////////////////////////////
    let DTTravelDocs;
    function tblTravelDocs() {

        var arrCols = [
            { "sTitle": "RID", bVisible: false },
            { "sTitle": "Name" },
            { "sTitle": "Doc" },
            { "sTitle": "Type" },
            { "sTitle": "Date Added" },
            { "sTitle": "UploadedBy" },
            { "sTitle": "" }
        ];
        DTTravelDocs = $("#tblTravelDocs").dataTable({
            "autoWidth": false,
            "iDisplayLength": 15,
            "bLengthChange": false,
            "bPaginate": false,
            "bInfo": false,
            "aaData": new Array(),
            "aoColumns": arrCols,
            "aaSorting": [[1, "asc"]]
        });
    }

    function onClickUploadDocument() {
        // Validate required fields
        if ($("#txtName").val() == " " || !$('#fileDocument')[0].files[0]) {
            showToast('warning', 'tr', "Please make sure all required fields are filled/Selected", "Incomplete Form");
            return;
        }
    
        var formData = new FormData();
        formData.append('nRefID', inID);
        formData.append('strName', $('#txtName').val());
        formData.append('nDocType', $('#cbdocType').val());
        formData.append('nDocFormat', $('#cbdocFormat').val());
        formData.append('strExpDate', $('#txtDocReview').val() || 0); 
        formData.append('file', $('#fileDocument')[0].files[0]);
        formData.append('strDescription', $('#txtDocSummary').val());
        formData.append('updateID', appUserID);
        formData.append('process', "uploadTravelDoc");
    
        // Submit form data
        $.ajax({
            type: 'post',
            url: 'app_data/service.php',
            beforeSend: function() {
                BlockUI();
            },
            data: formData,
            success: function(response) {
                let data = JSON.parse(response);
                
                if (data[0].flag) {
                    // Success - show alert and refresh
                    Swal.fire(
                        data[0].title,
                        data[0].msg, 
                        data[0].type
                    );
                    $('#mdlDocuments').modal('toggle');
                    loadTravelDoc();
                } else {
                    // Error - show toast
                    showToast(data[0].type, 'tr', data[0].msg, data[0].title);
                }
            },
            processData: false,
            contentType: false,
            error: OnError,
            complete: function() {
                UnBlockUI();
            }
        });
    }
    
    function loadTravelDoc() {
        let data = {
            "process": "getTravelDocs",
            refID: inID
        };
        $.ajax({
            type:"POST",
            beforeSend: function () {
                BlockUI();
            },
            url:"app_data/service.php",
            dataType: "json",
            data: $.param(data),
            success: onSuccessloadTravelDoc,
            error: OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }
    
    function onSuccessloadTravelDoc(data) {
        console.log(data);
        DTTravelDocs.fnClearTable();
        if (data && data.length > 0) {
            $("#lblAttachments").html(data.length);
            var arrData = new Array();
            var row;
            for (var i = 0; i < data.length; i++) {
                row = new Array();
    
                var item = data[i];
                row.push(item.RID);
                row.push(item.Client);
                row.push('<a href="bof/' + item.Filename +'"  target="_blank"> <img src="assets/img/icons/pdf.png" alt="' + item.format+'" />' + item.OriginalName +'</a>');
                row.push(item.strType);
                row.push(item.strDateCreated);
                row.push(item.strCreatedBy);
                row.push('<button onclick="onClickDeleteDoc('+item.RID+',\'' + item.Filename +'\')" class="btn btn-danger btn-flat delete"><span class="fa fa-trash"></span> </button>');
                arrData.push(row);
    
    
            }
            DTTravelDocs.fnClearTable();
            DTTravelDocs.fnAddData(arrData);
        }
    }
    
    function viewDocuments(inID) {
        $("#editDocuments").modal({
            backdrop: 'static',
            keyboard: false
        });
        for (let i = 0; i < arrDocuments.length; i++) {
            if (inID == arrDocuments[i].docID) {
                docID = inID;
                let item = arrDocuments[i];
    
                $('#lblDocDate').html(item.date_created);
    
                $('#ecbDocType').val(item.typeID).change();
                $('#ecbDocVisit').val(item.visit).change();
                $('#ecbDocuType').val(item.formatID).change();
    
                $("#etxtDocSummary").val(item.summary);
            }
        }
    
    }
    
    let nDoc,strFileName;
    function onClickDeleteDoc(inDoc,inFileName,inName) {
        console.log(inDoc,inFileName);
        $("#lblDelDoc").text(inName);
        nDoc = inDoc;
        strFileName = inFileName;
        $("#mdlDelDocument").modal('show','static');
       
    }
    
    function onClickConfirmDelete() {
        let data = {
            process: "delDocument",
            nDocID: nDoc,
            strFilename: strFileName,
            updateID: appUserID
        };
        $.ajax({
            type:"POST",
            beforeSend: function () {
                BlockUI();
            },
            url:loginURL,
            dataType: "json",
            data: $.param(data),
            success: function (data) {
                //let data = data1[0];
                console.log(data);
                if(data.flag){
                    Swal.fire(
                        ''+data.title+'',
                        ''+data.msg+'',
                        ''+data.type+''
                    );
                    $('#mdlDelDocument').modal('toggle'); 
                    loadSystemDoc()
                }else {
                    showToast(data.type,'tr',data.msg,data.title);
                }
            },
            error: OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }