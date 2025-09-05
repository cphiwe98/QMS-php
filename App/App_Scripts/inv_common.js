let oPrice = {};

var arrFacility = document.getElementsByClassName("inFacility");
var arrCheckIn = document.getElementsByClassName("inCheckIn");
var arrCheckOut = document.getElementsByClassName("inCheckOut");
var arrNights = document.getElementsByClassName("inNights");
var arrQuantity = document.getElementsByClassName("inQuantity");
var arrPrice = document.getElementsByClassName("inPrice");
var arrExtras = document.getElementsByClassName("inExtras");


function onGetRates(nCity,bClient = false) {
    let data = {
        "process": "getRates",
        provID: $("#cbdProvince").val(),
        cityID: nCity
    };
    let strURL = "app_data/service.php";
    if(bClient)
        strURL = "Web/app_data/service.php";
    $.ajax({
        type: "POST",
        beforeSend: function () {
            BlockUI();
        },
        url:strURL ,
        dataType: "json",
        data: $.param(data),
        success: function (data) {
            console.log(data);
            if (data.length > 0) {
                oPrice.Price10 = parseFloat(data[0].InitialPrice);
                oPrice.PerKgPrice = parseFloat(data[0].PerKgPrice);

                oPrice.Surcharges = data;
                
                $("#lblInitialPrice").html("First 10KG : R<b>" + oPrice.Price10 + "</b> | 1KG after R<b>" + oPrice.PerKgPrice + "</b>");
            } else {
                showToast('info', 'tc', $("#cbdCity  option:selected").text() + " does not have a price associated with it", "Missing Price");
                $("#lblInitialPrice").html("");
            }



        },
        error: OnError,
        complete: function () {
            UnBlockUI();
        }
    });
}

let nTotalPrice = new Array();
let weight;
let nQty;
let grandTotal = nwGrandTotal = nvGrandTotal = parseFloat(0);

function onCalculatePricing() {
    $("#lblTotalCost,#lblTotalPrice,#lblVolumetrixCost").html("");

    grandTotal = parseFloat(0);
    nTotalPrice = [];
    for (var i = 0; i < arrType.length; i++) {
        if (arrType[i].value == '0' ||
            arrLength[i].value == '' ||
            arrWidth[i].value == "" ||
            arrHeight[i].value == "" ||
            arrWeight[i].value == "" ||
            arrQuantity[i].value == "" ||
            arrContent[i].value == '0') {
            showToast('warning', 'tr', "Please ensure that all package details are filled in for each", "Missing Package info");
            return;
        }
    }

    for (var i = 0; i < arrType.length; i++) {
        let nwTotal, nvTotal = 0;
        nwGrandTotal = 0;
        weight = arrWeight[i].value;
        nQty = arrQuantity[i].value;
        nvTotal = nwTotal = oPrice.Price10;
        if (weight > 10) {
            let extraWeight = parseFloat(weight - 10);
            let extraCost = parseFloat(extraWeight * oPrice.PerKgPrice);
            nwTotal = parseFloat(oPrice.Price10 + extraCost);
        }

        nwGrandTotal += parseFloat(addDecimals(nwTotal * nQty));
        let vWeight = calculateVolumetricWeight(
            arrLength[i].value,
            arrWidth[i].value,
            arrHeight[i].value);
        if (vWeight > 10) {
            let extraWeight = parseFloat(vWeight - 10);
            let extraCost = parseFloat(extraWeight * oPrice.PerKgPrice);
            nvTotal = parseFloat(oPrice.Price10 + extraCost);
        }
       
        //nvTotal > nwTotal ? nTotalPrice[i] = nvTotal : nTotalPrice[i] = nwTotal;
        nvGrandTotal = parseFloat(addDecimals(nvTotal * nQty));
        // Determine the higher cost (actual weight vs volumetric weight)
        let rowTotal = parseFloat(Math.max(nwTotal, nvTotal) * nQty);

        arrPrice[i].value = rowTotal;
        grandTotal += rowTotal;
    }

    $("#lblTotalCost").html(nwGrandTotal);
    $("#lblTotalPrice").html(nvGrandTotal);
    $("#lblVolumetrixCost").html(grandTotal);
}


function onAddSurcharge(inCharge) {
    grandTotal = grandTotal + parseFloat(inCharge);
    $("#lblTotalPrice").html(grandTotal);
}

function onMinusSurcharge(inCharge) {
    grandTotal = grandTotal - parseFloat(inCharge);
    $("#lblTotalPrice").html(grandTotal);
}


function handleFormAddition() {
    // Accommodation button click handler
    $('.add_accommodation').on('click', function(e) {
        e.preventDefault();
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
                            <input type="text" name="txtCheckIn" placeholder="Check-In" class="form-control date_only inCheckIn">
                            <span class="input-group-text"><i class="fa fa-calendar-check-o"></i></span>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <label for="txtCheckOut">Check Out Date</label>
                        <div class="input-group input-group-merge">
                            <input type="text" name="txtCheckOut" placeholder="Check-Out" class="form-control date_only inCheckOut">
                            <span class="input-group-text"><i class="fa fa-calendar-minus-o"></i></span>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <label for="txtNights">Number of Nights</label>
                        <div class="input-group input-group-merge">
                            <input type="number" name="txtNights" placeholder="Nights" class="form-control inNights">
                            <span class="input-group-text">#</span>
                        </div>
                    </div>
                    <div class="col-md-4 mb-3">
                        <label for="txtPrice">Price</label>
                        <div class="input-group input-group-merge">
                            <input type="number" name="txtPrice" placeholder="Price" class="form-control inPrice">
                            <span class="input-group-text">R</span>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <label for="txtQuantity">Number of People</label>
                        <div class="input-group input-group-merge">
                            <input type="number" name="txtQuantity" placeholder="Guests" class="form-control inQuantity">
                            <span class="input-group-text">#</span>
                        </div>
                    </div>
                    <div class="col-md-6 mb-5">
                        <label class="form-label">Accommodation Additions</label>
                        <input type="text" class="form-control inExtras" placeholder="Add accommodation">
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
    });

    // Flight button click handler
    $('.add_flight').on('click', function(e) {
        e.preventDefault();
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
                            <input type="text" name="txtDepartureDate" placeholder="Departure Date" class="form-control date_only inDepartureDate">
                            <span class="input-group-text"><i class="fa fa-plane"></i></span>
                        </div>
                    </div>
                    <div class="col-md-4 mb-3">
                        <label for="txtPassengers">Number of Passengers</label>
                        <div class="input-group input-group-merge">
                            <input type="number" name="txtPassengers" placeholder="Passengers" class="form-control inPassengers">
                            <span class="input-group-text">#</span>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <label for="txtFlightPrice">Flight Price</label>
                        <div class="input-group input-group-merge">
                            <input type="number" name="txtFlightPrice" placeholder="Price" class="form-control inFlightPrice">
                            <span class="input-group-text">R</span>
                        </div>
                    </div>
                    <div class="col-md-12 mb-5">
                        <label class="form-label">Flight Additions</label>
                        <input type="text" class="form-control inFlightNotes" placeholder="Add flight notes">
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
        initializeDateElement();
    });

    // Car Hire button click handler
    $('.add_carhire').on('click', function(e) {
        e.preventDefault();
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
                            <input type="text" name="txtPickupDate" placeholder="Pickup Date" class="form-control date_only inPickupDate">
                            <span class="input-group-text"><i class="fa fa-car"></i></span>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <label for="txtDropoffDate">Dropoff Date</label>
                        <div class="input-group input-group-merge">
                            <input type="text" name="txtDropoffDate" placeholder="Dropoff Date" class="form-control date_only inDropoffDate">
                            <span class="input-group-text"><i class="fa fa-car"></i></span>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <label for="txtCarHirePrice">Car Hire Price</label>
                        <div class="input-group input-group-merge">
                            <input type="number" name="txtCarHirePrice" placeholder="Price" class="form-control inCarHirePrice">
                            <span class="input-group-text">R</span>
                        </div>
                    </div>
                    <div class="col-md-4 mb-3">
                        <label for="txtDetails">Details</label>
                        <div class="input-group input-group-merge">
                            <input type="text" name="txtDetails" placeholder="Details" class="form-control inDetails">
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
    });

     // Miscelanious line item button click handler
     $('.add_misc').on('click', function(e) {
        e.preventDefault();
        const miscItemForm = `
            <div class="row divMiscItem mt-3">
                <div class="row">
                    <div class="col-md-4 mb-3">
                        <label for="txtDetails">Line Description</label>
                        <div class="input-group input-group-merge">
                            <input type="text" name="txtDetails" placeholder="Details" class="form-control inDescription">
                        </div>
                    </div>
                    <div class="col-md-4">
                        <label for="txtPickupDate">Date From</label>
                        <div class="input-group input-group-merge">
                            <input type="text" name="txtPickupDate" placeholder="Pickup Date" class="form-control date_only inDateFrom">
                            <span class="input-group-text"><i class="fa fa-calendar"></i></span>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <label for="txtDropoffDate">Date till</label>
                        <div class="input-group input-group-merge">
                            <input type="text" name="txtDropoffDate" placeholder="Dropoff Date" class="form-control date_only inDateTo">
                            <span class="input-group-text"><i class="fa fa-calendar"></i></span>
                        </div>
                    </div>
                     <div class="col-md-4 mb-3">
                        <label for="txtCarHirePrice">Days</label>
                        <div class="input-group input-group-merge">
                            <input type="number" placeholder="DAYS" class="form-control inItemDays">
                            <span class="input-group-text">#</span>
                        </div>
                    </div>
                     <div class="col-md-4 mb-3">
                        <label for="txtCarHirePrice">Quantity</label>
                        <div class="input-group input-group-merge">
                            <input type="number" placeholder="QTY" class="form-control inItemQty">
                            <span class="input-group-text">#</span>
                        </div>
                    </div>
                    <div class="col-md-4 mb-3">
                        <label for="txtCarHirePrice">Item Price</label>
                        <div class="input-group input-group-merge">
                            <input type="number" placeholder="Price" class="form-control inItemPrice">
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

    // Remove form handler
    $(document).on('click', '.remove-form', function(e) {
        e.preventDefault();
        $(this).closest('.row').parent().remove();
    });
}

// Initialize date pickers and other form elements
function initializeDateElement() {
    // Initialize date pickers
    $('.date_only').flatpickr({
        dateFormat: "Y-m-d",
        allowInput: true
    });
}

function calculateNights(checkInDate, checkOutDate) {
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    const timeDiff = checkOut - checkIn;
    const nights = timeDiff / (1000 * 3600 * 24);
    return nights > 0 ? nights : 0;
}

$(document).on('change', '.inCheckIn, .inCheckOut', function() {
    const row = $(this).closest('.row');
    const checkInDate = row.find('.inCheckIn').val();
    const checkOutDate = row.find('.inCheckOut').val();
    const nights = calculateNights(checkInDate, checkOutDate);
    row.find('.inNights').val(nights);
});