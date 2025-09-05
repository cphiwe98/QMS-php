let DTClient, inID = 0;
let DTQuote, nPrice = 0;
let strInvNumber = "";
$(document).ready(function (e) {
    checkSession();
    SetupProfile();
    // Parcel Order
    $("#btnSaveQuote").on("click", function (e) { e.preventDefault(); saveQuote(); });
    $(document).on("dblclick", "#tblQuote tbody tr", function (event) { OnContentsRowDoubleClicked(event, this); });

    //$("#cbService").on("change", function (e) { e.preventDefault(); onChangeService(this.value); });
    $("#btnPreviewInvoice").on("click", function (e) { e.preventDefault(); onClickPreviewInvoice(); });
    $("#btnSavePdf").on("click", function (e) { e.preventDefault(); onPDFsave('mdlQuotePrev'); });
    $("#btnPrintQuote").on("click", function (e) { e.preventDefault(); printQuotation(); });
    $("#btnPrintPDF").on("click", function(e) {
        e.preventDefault();
        generateQuotePDF();
    });

    //Validate employee data
    $("#frmClient77").validate({
        onkeyup: false,
        rules: {
            "txtBizName": { required: true },
            "txtAddress": { required: true },
            "txtSuburb": { required: true },
            "txtfirstname": { required: true },
            "txtLastname": { required: true },
            "txtContact": { required: true,number: true },
            "txtEmail": { required: true },
            "cbProvince": { verDropdown: '0' },
            "cbBizType": { verDropdown: '0' }
        },
        messages: {
            "txtBizName": { required: " * Required" },
            "txtfirstname": { required: " * Required" },
            "txtLastname": { required: " * Required" },
            "txtContact": {
                required: " * Required",
                number: " * Please enter a valid contact nyumber e.g. 0821234567"
            },
            "txtEmail": { required: " * Required", email: " * Enter valid email" },
            "txtAddress": { required: " * Required" },
            "cbProvince": { verDropdown: "* Required" },

        }
    });

});

////////////////////////////////////////////////////////
//--------------- Page Setup  --------------------/
////////////////////////////////////////////////////////

    function SetupProfile() {
        tblQuotes();
        initializeDateElement();
        cbLookup(3, "cbPType", false, " Type");
        cbLookup(1,"Province",true," Province");
        cbLookup(37,"QAddress",true," Address");
        onGetQuotation();
        handleFormAddition();
        getCombo("vwbusinessall"
            ,"RID"
            ,"Name"
            ,"cbClient"
            ,false
            ,"Client")
    }

    function tblQuotes() {
        var arrCols = [
            { "sTitle": "RID",bVisible :false },
            { "sTitle": "Client" },
            { "sTitle": "Contact" },
            { "sTitle": "Number" },
            { "sTitle": "Amount" },
            { "sTitle": "Date Logged" },
            { "sTitle": "Status" },
            { "sTitle": "" }
        ];
        DTQuote = $("#tblQuote").dataTable({
            "autoWidth": false,
            "iDisplayLength": 15,
            "bLengthChange": false,
            "bPaginate": true,
            "bInfo": true,
            "aaData": new Array(),
            "aoColumns": arrCols,
            "aaSorting": [[1, "asc"]]
        });
    }

////////////////////////////////////////////////////////
//--------------- Business Details  -------------------/
////////////////////////////////////////////////////////



////////////////////////////////////////////////////////
//--**-------------- Quotation  --------------**------/
////////////////////////////////////////////////////////


    function onGetQuotation() {

        let data = {
            process: "getQuotes",
            quoteID: 0,
            updateID: appUserID,
        };
        //console.log(data)
        $.ajax({
            type: "POST",
            url: "app_data/service.php",
            beforeSend: function () {
                BlockUI();
            },
            dataType: "json",
            data: $.param(data),
            success: onSuccessOnGetQuotation,
            error: OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    function onSuccessOnGetQuotation(data) {
        console.log(data);
        DTQuote.fnClearTable();
        if (data && data.length > 0) {
            arrMemeberData = data;
            var arrData = new Array();
            var row;
            for (var i = 0; i < data.length; i++) {
                row = new Array();
                var item = data[i];
                var strLink = "qID="+item.RID;
                strLink = encrypt(strLink)
                row.push(item.RID);
                row.push(item.Name);
                row.push(item.Number);
                row.push("Qut" + padNumber(item.RID));
                row.push(item.TotalPrice);
                row.push(item.strDateGenerated);
                row.push(onGetStatus(item.Status));
                if (item.Status == 2) {
                    row.push(
                        '<a type="button" class="btn btn-success btn-xs" style="margin-left:3px" href="quote_man.html?' + strLink + '"><i class="fa fa-eye"></i>&nbsp; View  </a>'
                    );
                } else {
                    row.push(
                        '<button type="button" class="btn btn-primary btn-xs ml-2" onclick="onUpdateStatus(' + item.RID + ')"><i class="fa fa-edit"></i> Status  </button>' +

                        '<a type="button" class="btn btn-success btn-xs" style="margin-left:3px" href="quote_man.html?' + strLink + '"><i class="fa fa-eye"></i>&nbsp; View  </a>'  +
                        '<button type="button" class="btn btn-danger btn-xs" style="margin-left:3px" onclick="onClickDelete(' + item.RID + ')"><i class="fa fa-trash"></i> Del  </button>'
                    );
                }

                if (row.length != 0)
                    arrData.push(row);
            }

            DTQuote.fnClearTable();
            if (arrData.length > 0)
                DTQuote.fnAddData(arrData);
        }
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
                showToast('warning', 'tr', "Please ensure that all package details are filled in for each", "Missing Package info");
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

                    $("#mdlQuotationNew").modal('hide');
                    $("#mdlQuotePrev").modal('hide');
                    $("#txtQuotationNotes").val('');
                    onGetQuotation();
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
        // Check if all required fields are populated
        const requiredFields = {
            'Company Name': $("#txtName").val(),
            'Address': $("#txtAddress").val(),
            'City': $('#txtCity').val(),
            'Suburb': $('#txtSuburb').val(),
            'Province': $('#cbProvince option:selected').val(),
            'Contact Number': $("#txtNumber").val(),
            'Email': $("#txtEmail").val(),
            'Invoice Date': $("#txtDateGenerated").val(),
            'Date Valid till': $("#txtDateValid").val()
        };

        const emptyFields = Object.entries(requiredFields)
            .filter(([_, value]) => !value || value.trim() === '')
            .map(([field]) => field);

        if (emptyFields.length > 0) {
            showToast(
                'warning',
                'tr',
                'Please fill in all required fields:<br/>' + emptyFields.join('<br/>'),
                'Incomplete form',
            );
            return;
        }

        let d = new Date();

        // Current date
        let day = d.getDate();
        let month = d.getMonth() + 1; // Months are zero-based
        let year = d.getFullYear();

        let curDate = `${day}/${month < 10 ? '0' + month : month}/${year}`;

        // Valid date (14 days later)
        d.setDate(d.getDate() + 14);
        let futureDay = d.getDate();
        let futureMonth = d.getMonth() + 1;
        let futureYear = d.getFullYear();

        let validDate = `${futureDay}/${futureMonth < 10 ? '0' + futureMonth : futureMonth}/${futureYear}`;

        $("#tblInvPreview").empty();
        
        // Set invoice details with error handling
        try {
            $("#lblCmpName").html($("#txtName").val());
            $("#lblCmpAddress").html([
            $("#txtAddress").val(),
            $('#cbCity option:selected').text(),
            $('#txtSuburb').val(),
            $('#cbProvince option:selected').text()
            ].filter(Boolean).join(' | '));
            $("#lblContact").html($("#txtNumber").val());
            $("#lblCmpEmail").html($("#txtEmail").val());
            $("#lblNote").html($("#txtQuotationNotes").val());
            $("#lblDateToday").html(curDate);
            $("#lblInvDateValid").html(validDate);
            $("#lblGeneratedBy").html(userName);
            $("#lblServiceType").html($("#cbService option:selected").text());
            $("#lblQAddress").html($("#cbQuotationAddress option:selected").text());
        } catch (err) {
            console.error('Error setting invoice details:', err);
        }

        invoiceItems(); // Fixed function name

        $("#btnSaveQuote").removeClass("hidden");
    }


    let totalPrice = 0;
    function invoiceItems() {
        totalPrice = 0;
        $("#tblInvPreview").empty();
        let rowHtml;
        let accommodationSubtotal = 0;

        // Process Accommodation Items
        if (document.getElementsByClassName("divItems").length > 0) {
            rowHtml = `<tr class="ItemHeader" height="10">
            <td span="8" class="text-center"><b>Accommodation</b></td>
            </tr>`;
            $("#tblInvPreview").append(rowHtml);
        }

        $('.divItems').each(function(i) {
            try {
            const facility = $(this).find('.inFacility option:selected').text();
            const checkIn = $(this).find('.inCheckIn').val();
            const checkOut = $(this).find('.inCheckOut').val();
            const nights = parseInt($(this).find('.inNights').val());
            const guests = parseInt($(this).find('.inQuantity').val());
            const price = parseFloat($(this).find('.inPrice').val());
            const extras = $(this).find('.inExtras').val();
            const lineTotal = (price * nights) * guests;

            rowHtml = `
                <tr>
                <td class="no">A${String(i + 1).padStart(2, '0')}</td>
                <td class="desc">
                    <b>${facility}</b><br/>
                    <span id="lblContent">${extras}</span>
                </td>
                <td class="chkin">${checkIn}</td>
                <td class="chkout">${checkOut}</td>
                <td class="nights">${nights}</td>
                <td class="guest">${guests}</td>
                <td class="price">R${addSpaceForThousands(addDecimals(price))}</td>
                <td class="total">R${addSpaceForThousands(addDecimals(lineTotal))}</td>
                </tr>`;

            $("#tblInvPreview").append(rowHtml);
            accommodationSubtotal += lineTotal;
            totalPrice += lineTotal;
            } catch (err) {
            console.error('Error processing accommodation row:', i, err);
            }
        });

        // Add accommodation subtotal
        if ($('.divItems').length > 0) {
            rowHtml = `
            <tr class="ItemHeader">
                <td colspan="7" class="text-right">Accommodation Sub-Total</td>
                <td class="total">R${addSpaceForThousands(addDecimals(accommodationSubtotal))}</td>
            </tr>`;
            $("#tblInvPreview").append(rowHtml);
        }

        // Process Flight Items
        let flightSubtotal = 0;
        if ($('.divFlights').length > 0) {
            rowHtml = `<tr class="ItemHeader" colspan="8">
            <td class="text-center">Flights</td>
            </tr>`;
            $("#tblInvPreview").append(rowHtml);
        }

        $('.divFlights').each(function(i) {
            try {
            const airline = $(this).find('.inAirline option:selected').text();
            const fromAirport = $(this).find('.inFromAirport option:selected').text();
            const toAirport = $(this).find('.inToAirport option:selected').text();
            const departureDate = $(this).find('.inDepartureDate').val();
            const price = parseFloat($(this).find('.inFlightPrice').val());
            const passengers = parseInt($(this).find('.inPassengers').val());
            const notes = $(this).find('.inFlightNotes').val();
            const lineTotal = price * passengers;

            rowHtml = `
                <tr>
                <td class="no">F${String(i + 1).padStart(2, '0')}</td>
                <td class="desc">
                    <b>${airline}</b><br/>
                    <span id="lblContent">${fromAirport} to ${toAirport}</span>
                    <span id="lblContent">${notes}</span>
                </td>
                <td class="chkin">${departureDate}</td>
                <td class="chkout">${departureDate}</td>
                <td class="nights">1</td>
                <td class="guest">${passengers}</td>
                <td class="price text-right">R${addSpaceForThousands(addDecimals(price))}</td>
                <td class="total">R${addSpaceForThousands(addDecimals(lineTotal))}</td>
                </tr>`;

            $("#tblInvPreview").append(rowHtml);
            flightSubtotal += lineTotal;
            totalPrice += lineTotal;
            } catch (err) {
            console.error('Error processing flight row:', i, err);
            }
        });

        if ($('.divFlights').length > 0) {
            rowHtml = `
            <tr class="ItemHeader">
                <td colspan="7" class="text-right">Flights Sub-Total</td>
                <td class="total">R${addSpaceForThousands(addDecimals(flightSubtotal))}</td>
            </tr>`;
            $("#tblInvPreview").append(rowHtml);
        }

        // Process Car Hire Items
        let carHireSubtotal = 0;
        if($('.divCarHire').length > 0) {
            rowHtml = `<tr class="ItemHeader" colspan="8">
            <td class="text-center">Car Hire</td>
            </tr>`;
            $("#tblInvPreview").append(rowHtml);
        }

        $('.divCarHire').each(function(i) {
            try {
            const vehicleService = $(this).find('.inVehicleService option:selected').text();
            const vehicleType = $(this).find('.inVehicleType option:selected').text();
            const pickupDate = $(this).find('.inPickupDate').val();
            const dropoffDate = $(this).find('.inDropoffDate').val();
            const price = parseFloat($(this).find('.inCarHirePrice').val());
            const details = $(this).find('.inDetails').val();

            rowHtml = `
                <tr>
                <td class="no">C${String(i + 1).padStart(2, '0')}</td>
                <td class="desc">
                    <b>${vehicleService} : ${vehicleType}</b><br/>
                    <span id="lblContent">${details}</span>
                </td>
                <td class="chkin">${pickupDate}</td>
                <td class="chkout">${dropoffDate}</td>
                <td class="nights">1</td>
                <td class="guest">1</td>
                <td class="price text-right">R${addSpaceForThousands(addDecimals(price))}</td>
                <td class="total">R${addSpaceForThousands(addDecimals(price))}</td>
                </tr>`;

            $("#tblInvPreview").append(rowHtml);
            carHireSubtotal += price;
            totalPrice += price;
            } catch (err) {
                    console.error('Error processing car hire row:', i, err);
                }
        });

        if($('.divCarHire').length > 0) {
            rowHtml = `
            <tr class="ItemHeader">
                <td colspan="7" class="text-right">Transport Sub-Total</td>
                <td class="total">R${addSpaceForThousands(addDecimals(carHireSubtotal))}</td>
            </tr>`;
            $("#tblInvPreview").append(rowHtml);
        }

        //Process Misc
        $('.divMiscItem').each(function(i) {
            try {
                const Description = $(this).find('.inDescription').val();
                const DateFrom = $(this).find('.inDateFrom').val(); 
                const DateTo = $(this).find('.inDateTo').val();
                
                // Calculate days between dates
                const startDate = new Date(DateFrom);
                const endDate = new Date(DateTo);
                const timeDiff = endDate - startDate;
                const ItemDays = Math.ceil(timeDiff / (1000 * 60 * 60 * 24)) || 0;

                $(this).find('.inItemDays').val(ItemDays); // Update days field
                
                const ItemQty = parseFloat($(this).find('.inItemQty').val());
                const ItemPrice = parseFloat($(this).find('.inItemPrice').val());
                const lineTotal = parseFloat((ItemPrice * ItemDays) * ItemQty);
                
                rowHtml = `
                    <tr>
                    <td class="no">M${String(i + 1).padStart(2, '0')}</td>
                    <td class="desc">
                        <b>${Description}</b>
                    </td>
                    <td class="chkin">${DateFrom}</td>
                    <td class="chkout">${DateTo}</td>
                    <td class="nights">${ItemDays}</td>
                    <td class="guest">${ItemQty}</td>
                    <td class="price text-right">R${addSpaceForThousands(addDecimals(ItemPrice))}</td>
                    <td class="total">R${addSpaceForThousands(addDecimals(lineTotal))}</td>
                    </tr>`;

                $("#tblInvPreview").append(rowHtml);
                //itemMiscSubtotal += price;
                console.log(lineTotal)
                totalPrice += lineTotal;
            } catch (err) {
                    console.error('Error processing car hire row:', i, err);
                }
        });

        // Calculate and display totals with VAT
        const subtotal = totalPrice;
        const tax = subtotal * 0.15;
        const grandTotal = subtotal + tax;

        $("#lblSubTotal").html(`R${addSpaceForThousands(addDecimals(subtotal))}`);
        $("#lblTax").html(`R${addSpaceForThousands(addDecimals(tax))}`);
        $("#lblGrandTotal").html(`R${addSpaceForThousands(addDecimals(grandTotal))}`);

        $("#mdlQuotePrev").modal('show');
    }


////////////////////////////////////////////////////////
//--------------- Parcel Orders  -------------------/
////////////////////////////////////////////////////////

    function onGetQuote(inID) {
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
            success: onSuccessOnGetQuote,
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
            strInvNumber = padNumber(item.RID);
            $("#lblCmpName").html(item.ContactName);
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
                            <td class="price" >R${addSpaceForThousands(addDecimals(unitPrice))}</td>
                            <td class="total">R${addSpaceForThousands(addDecimals(lineTotal))}</td>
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
                        <td class="total">R${addSpaceForThousands(addDecimals(accommodationSubtotal))}</td>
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
                            <td class="price">R${addSpaceForThousands(addDecimals(unitPrice))}</td>
                            <td class="total">R${addSpaceForThousands(addDecimals(lineTotal))}</td>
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
                        <td class="total">R${addSpaceForThousands(addDecimals(flightSubtotal))}</td>
                    </tr>
                `;
                $("#tblInvPreview").append(rowHtml);
            }
    
            let carHireSubtotal = 0;
            // Add car hire items
            if (carHireItems.length > 0) {
                rowHtml = `<tr class="ItemHeader" colspan="8">
                    <td>Car Hire</td>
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
                            <td class="chkout">${lineItem.strDropOffDate}</td>
                            <td class="nights">1</td>
                            <td class="guest">1</td>
                            <td class="price">R${addSpaceForThousands(addDecimals(unitPrice))}</td>
                            <td class="total">R${addSpaceForThousands(addDecimals(unitPrice))}</td>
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
                        <td class="total">R${addSpaceForThousands(addDecimals(carHireSubtotal))}</td>
                    </tr>
                `;
                $("#tblInvPreview").append(rowHtml);
            }

            // Process Misc Items
            let itemMiscSubtotal = 0;
            if (MiscItems.length > 0) {
                rowHtml = `<tr class="ItemHeader" colspan="8">
                    <td>Miscellaneous</td>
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
                        <td class="price" style="border: 1px solid #c5c5c5;">R${addSpaceForThousands(addDecimals(unitPrice))}</td>
                        <td class="total" style="border: 1px solid #c5c5c5;">R${addSpaceForThousands(addDecimals(lineTotal))}</td>
                    </tr>`;

                $("#tblInvPreview").append(rowHtml);
                //itemMiscSubtotal += price;
                console.log(lineTotal)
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
    
        $("#btnSaveQuote").addClass("hidden");
        $("#mdlQuotePrev").modal('show');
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

    

    function printQuotation() {
        // Get the quotation div
        const element = document.getElementById('divQuotation');
        
        // Create a new window for printing
        const printWindow = window.open('', '_blank');
        
        // Add content and styles to print window
        printWindow.document.write(`
            <html>
                <head>
                    <title>Quotation ${strInvNumber}</title>
                    <link rel="stylesheet" href="assets/css/invoice.css">
                    <style>
                        @media print {
                            body { margin: 0; }
                            @page { 
                                size: landscape;
                                margin: 10mm; 
                            }
                            table {
                                width: 100%;
                                border-collapse: collapse;
                            }
                            table td, table th {
                                padding: 8px;
                                border: 1px solid #ddd;
                            }
                            .divQuotation {
                                padding: 20px;
                            }
                            .no { width: 5%; }
                            .desc { width: 30%; }
                            .chkin, .chkout { width: 10%; }
                            .nights, .guest { width: 8%; }
                            .price, .total { width: 12%; }
                            .ItemHeader { background-color: #f8f9fa; }
                            .text-right { text-align: right; }
                            .text-center { text-align: center; }
                            hr { border-top: 1px solid #ddd; }
                        }
                    </style>
                </head>
                <body>
                    ${element.outerHTML}
                </body>
            </html>
        `);

        // Wait for content to load then print
        printWindow.document.close();
        printWindow.onload = function() {
            try {
                printWindow.print();
                // Close window after print dialog closes
                printWindow.onafterprint = function() {
                    printWindow.close();
                };
            } catch(error) {
                console.error('Print error:', error);
                showToast("error", "tr", "Error printing: " + error, "Error");
                printWindow.close();
            }
        };
    }

   





