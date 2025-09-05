let vhlTableContents,DTClient,inID = 0,inWorkID = 0;
let DTEmpDocs,DTTokens,nPrice = 0;
var nCatA,nCatB,nCatC,nCatD,strRisk;
$(document).ready(function(e) {
    checkSession();


    let query = getParams(document.location.search);
    if(!query.pageID){
        inID = appUserID;
    }else {
        inID = query.pageID;
    }
    
    SetupProfile();
    // //Update Personal Info 
    $(document).on("dblclick", "#tblBizContacts tbody tr", function (event) { OnContactDoubleClicked(event, this); });

    $(".parNav").on("click", function (e) { e.preventDefault(); OnClickButtons(this); });
    //Barcode
    $("#btnGenPrintSticker").on("click", function (e) { e.preventDefault(); onPrintStickers(); });
    $("#tbGenStickers").on("click", function (e) { e.preventDefault(); loadClientBarcodes(); });
    $("#btnGenBarcode").on("click", function (e) { e.preventDefault(); OnGenerateBarcodes(); });
    
    $("#btnNewContact").on("click", function (e) { e.preventDefault(); onAddContact(); });
    
    $("#btnUpdateContact").on("click", function (e) { e.preventDefault(); OnUpdateClient(); });
    $("#btnUpdateBusiness").on("click", function (e) { e.preventDefault(); OnUpdateBusiness(); });
    $("#cbContacts").on("change", function (e) { e.preventDefault(); onClickGetClient(this.value); });
    //Pricing calculations
    $("#btnCalcPricin").on("click", function (e) { e.preventDefault(); onCalculatePricing(); });


    // $("#btnPrintStickers").on("click", function (e) { e.preventDefault();printResult('divPrntStickers'); });
    $('#btnPrintStickers').on('click', function() {
        var printContent = $('#divPrntStickers').html(); // Get the content of the modal body
        var originalContent = $('body').html(); // Store the original page content

        // Replace the body content with the modal content
        $('body').html(printContent);
        
        // Trigger the print dialog
        window.print();

        // Restore the original content after printing
        $('body').html(originalContent);
    });
    // Parcel Order
    $("#btnPlaceOrder").on("click", function (e) { e.preventDefault(); saveOrder(); });
    $("#liParcelActivity").on("click", function (e) { e.preventDefault(); onClickGetParcel(); });
    $(document).on("dblclick", "#tblParcels tbody tr", function (event) { OnContentsRowDoubleClicked(event, this); });

    $("#cbdProvince").on("change", function (e) { 
        e.preventDefault(); 
        getComboID("lkp_cities"
        ,"RID"
        ,"City"
        ,"cbdCity"
        ,"ProvinceID",this.value
        ,false
        ," City");
    });
    
    $("#cbdCity").on("change", function (e) { 
        e.preventDefault(); 
        onGetRates(this.value);
    });
    
    // Parcel adding 
    var max_fields = 20;
    var wrapper = $(".divParcel");
    var add_button = $(".add_parcel");
    $(wrapper).on("keyup", ".inWeight", function (e) { 
        e.preventDefault(); 
        //calcPrice(this.value);
    });
    var x = 1;
    $(add_button).click(function (e) {
        e.preventDefault();
        if (x < max_fields) {
            x++;
            $(wrapper).append(addParcelRow()); //add input box
            $("#lblParcels").html(x);
        } else {
            alert('You Reached the limits')
        }
    });

    $(wrapper).on("click", ".delete", function (e) {
        e.preventDefault();
        $(this).closest('.row').remove();
        x--;
        $("#lblParcels").html(x);
        $("#lblTotalCost").html(nPrice*x)
    });
    $("#divOrder,#divActivity").hide();


    $.validator.addMethod("verDropdown",
    function (value, element, arg) {
            return arg !== value;

        }, "* Required"
    );
    //Validate employee data
    $("#frmContactUser").validate({
        onkeyup: false,
        rules: {
            "txtfirstname": { required: true },
            "txtLastname": { required: true },
            "txtContact": { required: true,number: true },
            "txtEmail": { required: true },
            "txtJobTitle": { required: true }
        },
        messages: {
            "txtfirstname": { required: " * Required" },
            "txtLastname": { required: " * Required" },
            "txtContact": { 
                required: " * Required",
                number: " * Please enter a valid contact nyumber e.g. 0821234567" 
            },
            "txtEmail": { required: " * Required", email: " * Enter valid email" }

        }
    });

    $("#frmBusiness").validate({
        onkeyup: false,
        rules: {
            "txtBizName": { required: true },
            "txtAddress": { required: true },
            "txtSuburb": { required: true },
            "cbProvince": { verDropdown: '0' },
            "cbBizType": { verDropdown: '0' }
        },
        messages: {
            "txtBizName": { required: " * Required" },
            "txtAddress": { required: " * Required" },
            "cbProvince": { verDropdown: "* Required" },
            "cbBizType": { verDropdown: "* Required" }
        }
    });

    $("#frmDelivery").validate({
        onkeyup: false,
        rules: {
            "txtdContactName": { required: true },
            "txtdContactNumber": { required: true },
            "txtdAddress": { required: true },
            "txtdCity": { required: true },
            "cbdProvince": { verDropdown: '0' }
        },
        messages: {
            "txtdContactName": { required: " * Required" },
            "txtdContactNumber": { required: " * Required" },
            "txtdAddress": { required: " * Required" },
            "txtdCity": { required: " * Required" },
            "cbdProvince": { verDropdown: " * Required" }

        }
    });

    $('#chkSupplier').change(function() {
        if ($(this).is(':checked')) {
            $('.ThridParty').removeClass('hidden');
            getCombo("supplier","RID","Name","cbSupplier",false," Supplier");
        } else {
            $('.ThridParty').addClass('hidden');
        }
    });
});

////////////////////////////////////////////////////////
//--------------- Page Setup  --------------------/
////////////////////////////////////////////////////////

    function SetupProfile() {
        tblParcel();
        tblDTWayBills();
        tblDTBizContacts();
        cbLookup(2,"Country",true,"Country");
        cbLookup(1,"Province",true," Province");
        cbLookup(14,"cbDistace",false," Distance");
        cbLookup(12,"cbContent",false," Content");
        cbLookup(8,"cbBizType",false," Company types");
        cbLookup(3,"cbPType",false," Type");
        cbLookup(10,"cbServiceType",false," Service");
        getComboID("vwbizcontact"
            ,"RID"
            ,"strName"
            ,"cbContacts"
            ,"BizRID"
            ,inID
            ,false
            ,"Client")
        LoadClient();
    }

    function OnClickButtons(ele) {
        let a = ele.firstChild.nextSibling.id;

        switch (a) {
            case "liResC":
                $("#liBizC").removeClass("active");
                $("#liResC").addClass("active");
                $("#lblBusiness").html("Building / Floor / Unit");
                break;
            case "liBizC":
                $("#liResC").removeClass("active");
                $("#liBizC").addClass("active");
                $("#lblBusiness").html("Company Name");
                $("#divCountry").addClass('hidden');
                break;
            case "liResD":
                $("#liBizD").removeClass("active");
                $("#liResD").addClass("active");
                $("#liBizDI").removeClass("active");
                $("#lblDelivery").html("Building / Floor / Unit");
                $("#divCountry").addClass('hidden');
                break;
            case "liBizD":
                $("#liResD").removeClass("active");
                $("#liBizD").addClass("active");
                $("#liBizDI").removeClass("active");
                $("#lblDelivery").html("Company Name");
                $("#divCountry").addClass('hidden');
                break;
            case "liBizDI":
                $("#liBizD").removeClass("active");
                $("#liResD").removeClass("active");
                $("#liBizDI").addClass("active");
                $("#lblDelivery").html("Building / Floor / Unit");
                $("#divCountry").removeClass('hidden');
                break;
            case "liParcelSum":
                $("#liParcelOrder").removeClass("active");
                $("#liParcelActivity").removeClass("active");
                $("#liParcelSum").addClass("active");
                $("#divOrder").hide();
                $("#divActivity").hide();
                $("#divSummary").show();
                break;
            case "liParcelOrder":
                $("#liParcelSum").removeClass("active");
                $("#liParcelOrder").addClass("active");
                $("#liParcelActivity").removeClass("active");
                $("#divOrder").show();
                $("#divActivity").hide();
                $("#divSummary").hide();
                break; 
            case "liParcelActivity":
                $("#liParcelOrder").removeClass("active");
                $("#liParcelSum").removeClass("active");
                $("#liParcelActivity").addClass("active");
                $("#divOrder").hide();
                $("#divSummary").hide();
                $("#divActivity").show();
                break;   
            default:
                break;
        }

    }

    function onChangeDelivery(params) {
        
    }

////////////////////////////////////////////////////////
//--------------- Business Details  -------------------/
////////////////////////////////////////////////////////


    let arrClient = new Array();
    let Client,contactFile;
    var DTBizContacts;
    function tblDTBizContacts() {
        var arrCols = [
            { "sTitle": "RID","bVisible" : false},
            { "sTitle": "Name" },
            { "sTitle": "Email" },
            { "sTitle": "Contact" },
            { "sTitle": "Status" }
        ];
        DTBizContacts = $("#tblBizContacts").dataTable({
            "autoWidth": false,
            "iDisplayLength": 10,
            "bLengthChange": false,
            "bPaginate": true,
            "bInfo": true,
            "aaData": new Array(),
            "aoColumns": arrCols,
            "aaSorting": [[1, "asc"]]
        });
    }

    function LoadClient() {
        let data = {
            "process": "getAllClient",
            BizID : inID,
            updateID : appUserID
        };
        $.ajax({
            type:"POST",
            beforeSend: function () {
                BlockUI();
            },
            url:"app_data/service.php",
            dataType: "json",
            data: $.param(data),
            success: function (data) {
                //console.log(data,inID);
                    arrClient = data;
                    onSuccessLoadClient();
            },
            error: OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    function onSuccessLoadClient() {
        Client = arrClient[0];
       
        contactFile = arrClient['arrContacts'];
        console.log(Client);
        if(arrClient){
            
            clientID = inID;
            $("#txtBizName").val(Client.Name);
            $("#txtRegNo").val(Client.RegNo);
            $("#txtVatNo").val(Client.VatNo);
            $("#cbBizType").val(Client.Type).change();
            $("#txtCouriers").val(Client.Courier);
            $("#txtAddress,#txtcAddress").val(Client.Address);
            $("#txtSuburb,#txtcSuburb").val(Client.Town);
            $("#txtCity,#txtcCity").val(Client.City);
            $("#txtPosta,#txtcPostall").val(Client.Postal);
            $(".Province").val(Client.Province).change();
            $("#cbCountry").val(Client.Country).change();
            $("#txtNotes").val(Client.Notes);

            

            //Accounts
            $("#txtfirstnameAcc").val(Client.Name);
            $("#txtLastnameAcc").val(Client.Name);
            $("#txtContactAcc").val(Client.Name);
            $("#txtEmailAcc").val(Client.Name);
            $("#txtContactNotesAcc").val(Client.Name);

            $("#txtParcelWeek").val(Client.ParcelWeek);
            $("#txtParcelLocally").val(Client.ParcelLocal);
            $("#txtParcelNationally").val(Client.ParcelNational);
            $("#txtParcelRates").val(Client.RateWeekly);
            $("#txtParcelBarcode").val(Client.BarcodeWeekly);
            $("#cbParcelTypes").val(Client.Type);
            $("#txtParcelNotes").val(Client.Notes);
            var nBcodes = parseInt(Client.nBarcodes);
            let strColor = nBcodes < 10 ? "red" : "green";
            $("#divBarcodes").html('<small class="fw-semibold" style="color: '+strColor+';">'+nBcodes+'</small>')

            if (contactFile && contactFile.length > 0) {
                var arrData = new Array();
                var row;
                for (var i = 0; i < contactFile.length; i++) {
                    row = new Array();
                    var item = contactFile[i];
                    row.push(item.RID);
                    row.push(item.Name +' '+item.Surname);
                    row.push(item.Email);
                    row.push(item.Contact);      
                    row.push(item.isActive == 1 ? '<label class="alert-success">Active</label>' : '<label class="alert-danger">Disabled</label>'); 
                   
                    $("#txtContactName").val(contactFile[0].Name +' '+contactFile[0].Surname)
                    $("#txtContactNumber").val(contactFile[0].Contact)
                    $("#txtContactEmail").val(contactFile[0].Email)
                            
                    if(row.length != 0)
                        arrData.push(row);
                }
    
                DTBizContacts.fnClearTable();
                if(arrData.length > 0)
                    DTBizContacts.fnAddData(arrData);
            }
        }
    }

    
    function viewClient() {
        //console.log(Client);

        $("#txtName").val(Client.Name);
        $("#txtContact").val(Client.Contact);
        $("#txtEmail").val(Client.Email);
        $("#txtCompany").val(Client.Company);
        $("#txtAddress").val(Client.Address);

        $("#mdlClient").modal('show',{
            backdrop: 'static',
            keyboard: false  // to prevent closing with Esc button
        });
    }

    function onAddContact() {
        console.log("here")
        $("#frmContactUser")[0].reset();
        contactID = 0;
        $("#mdlContactAdd").modal('show');
    }
    function OnUpdateClient()
    {

        let data;
        var bDone = true;
        bDone = $("#frmContactUser").valid();
        if (!bDone) {
            //showToast('warning', 'tr', "Please complete all required fields on this page", "In-Complete Form");
            return;
        }
        let o = {
            "process": "updateClient",
            
            //Contact
            txtfirstname: $("#txtfirstname").val(),
            txtLastname: $("#txtLastname").val(),
            txtContact: $("#txtContact").val(),
            txtEmail: $("#txtEmail").val(),
            txtContactNotes: $("#txtContactNotes").val(),
            txtJobTitle: $("#txtJobTitle").val(),
            isActive: $('#chkIsActive').prop("checked") ? 1 : 0,
            BizID: inID,
            ClientID: contactID,
            updateBy: appUserID
        };


        //console.log(o);

        $.ajax({
            type: "POST",
            url: "app_data/service.php",
            data: $.param(o),
            dataType: "json",
            success: function (data1) {
                let data = data1[0];
                if(data.flag){
                    Swal.fire(
                        ''+data.title+'',
                        ''+data.msg+'',
                        ''+data.type+''
                    );
                    $("#mdlContactAdd").modal('hide');
                    LoadClient();
                }else {
                    showToast(data.type,'tr',data.msg,data.title);
                }
            },
            error: OnError
        });
    }

    function OnUpdateBusiness()
    {

        let data;
        var bDone = true;
        bDone = $("#frmBusiness").valid();
        if (!bDone) {
            //showToast('warning', 'tr', "Please complete all required fields on this page", "In-Complete Form");
            return;
        }
        let o = {
            "process": "updateBusiness",
            //Business details
            "txtBizName":  $("#txtBizName").val(),
            "cbBizType": $("#cbBizType").val(),
            "txtRegNo": $("#txtRegNo").val(),
            "txtVatNo": $("#txtVatNo").val(),
            "txtAddress": $("#txtAddress").val(),
            "txtSuburb": $("#txtSuburb").val(),
            "cbProvince":  $("#cbProvince option:selected").val(),
            "txtNotes":  $("#txtNotes").val(),
            "BizID": inID,
            updateBy: appUserID
        };


        //console.log(o);

        $.ajax({
            type: "POST",
            url: "app_data/service.php",
            data: $.param(o),
            dataType: "json",
            success: function (data1) {
                let data = data1[0];
                if(data.flag){
                    Swal.fire(
                        ''+data.title+'',
                        ''+data.msg+'',
                        ''+data.type+''
                    );
                    $("#mdlClientAdd").modal('hide');
                    $("#frmNewClient")[0].reset();
                    LoadClient();
                }else {
                    showToast(data.type,'tr',data.msg,data.title);
                }
            },
            error: OnError
        });
    }

    function OnContactDoubleClicked(event, objTR) {
        $(event.target).parent().parent().find("td").removeClass('selected');
        $(event.target).parent().find("td").addClass('selected');
        var rowData = DTBizContacts.fnGetData(objTR);
        if (rowData && rowData.length > 0) {
            var nRID = rowData[0];
            onContactClicked(nRID);
        }
    }

    let contactID = 0
    function onContactClicked(nID) {
        contactID = nID;
        for (let i = 0; i < contactFile.length; i++) {
            let Client = contactFile[i];
            if (nID = Client.RID) {
                //Contact
                $("#txtfirstname").val(Client.Name);
                $("#txtLastname").val(Client.Surname);
                $("#txtContact").val(Client.Contact);
                $("#txtEmail").val(Client.Email);
                $("#txtJobTitle").val(Client.JobTitle);
                $('#chkIsActive').prop('checked',Client.isActive == "1" ? true : false);

                $("#txtContactNotes").val(Client.Notes);

                $("#mdlContactAdd").modal('show');
            }
        }
    }
////////////////////////////////////////////////////////
//--------------- Generate Barcode --------------------/
////////////////////////////////////////////////////////
    var DTWayBills;
    function tblDTWayBills() {
        var arrCols = [
            { "sTitle": "RID","bVisible" : false},
            { "sTitle": "Wayill#" },
            { "sTitle": "Barcode" },
            { "sTitle": "Status" }
        ];
        DTWayBills = $("#tblWayBills").dataTable({
            "autoWidth": false,
            "iDisplayLength": 10,
            "bLengthChange": false,
            "bPaginate": true,
            "bInfo": true,
            "aaData": new Array(),
            "aoColumns": arrCols,
            "aaSorting": [[1, "asc"]]
        });
    }

    function OnGenerateBarcodes()
    {

        if ($("#cbBarcodes").val() == "0") {
            showToast('warning', 'tr', "Please select the number of barcodes to generate", "Barcode Unit");
            return;
        }
        let o = {
            "process": "generateBarcodes",
            nNumBarcodes : $("#cbBarcodes").val(),
            inClientID : inID,
            updateBy: appUserID
        };


        //console.log(o);

        $.ajax({
            type: "POST",
            url: "app_data/service.php",
            data: $.param(o),
            dataType: "json",
            beforeSend: function() {
                $("#btnGenBarcode").hide();
            },
            success: function (data1) {
                data = data1[0];
                if(data.flag){
                    Swal.fire(
                        ''+data.title+'',
                        ''+data.msg+'',
                        ''+data.type+''
                    );
                    $("#mdlGenBarcodes").modal('hide');
                    LoadClient();
                }else {
                    showToast(data.type,'tr',data.msg,data.title);
                }
            },
            error: OnError,
            complete: function() {
                $("#btnGenBarcode").show();
            },
        });
    }

    function loadBarcode() {
        let data = {
            "process": "getBarcode",
            "inID": appUserID
        };
        $.ajax({
            type:"POST",
            beforeSend: function () {
                BlockUI();
            },
            url:"app_data/service.php",
            dataType: "json",
            data: $.param(data),
            success: onSuccessloadBarcode,
            error: OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    function onSuccessloadBarcode(data) {
        console.log(data[0]);
        swal.fire({
            title :'Order Place',
            type:'success',
            imageUrl: data[0],
            text:'Order has been successfully placed with Ref number LN000215',
            imageWidth: 450,
            imageHeight: 130,
            imageAlt: 'Barcode'
        });
    }

    function loadClientBarcodes() {
        let data = {
            process: "getAllBarcodes",
            inClientID : inID
        };
        console.log(data);
        $.ajax({
            type:"POST",
            url:"app_data/service.php",
            beforeSend: function () {
                BlockUI();
            },
            dataType: "json",
            data: $.param(data),
            success: onSuccessLoadClientBarcodes,
            error : OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    var arrBarcodes = []; // Initialize an empty array for barcodes

    function onSuccessLoadClientBarcodes(data) {
        // Clear the existing table content
        DTWayBills.fnClearTable();
        
        if (data && data.length > 0) { // Ensure there's data to process
            var arrData = []; // Initialize array to hold table rows
            
            // Loop through each item in the data array
            for (var i = 0; i < data.length; i++) {
                var item = data[i];
                var row = []; // Initialize a new row array for each item
                
                // If RequestID is 0, push the barcode into the arrBarcodes array
                if(!item.RequestID) {
                    arrBarcodes.push(item.Barcode);
                }
                
                // Push the item fields into the row array
                row.push(item.RID); // Add RID
                row.push(item.Barcode); // Add Barcode
                
                // Add image if RequestID is available, otherwise display 'None'
                row.push(item.RequestID ? 
                    '<img src="waybills/' + item.Barcode + '.png" style="width: 85%; height: auto;"/>' : 'None');
                
                // Show 'Used' with a link or 'Available' based on RequestID
                row.push(item.RequestID > 0 ? 
                    '<span style="color: red; font-weight: bold"><a href="parcel_view.html?id=' + item.RequestID + '">Used</a></span>' : 
                    '<span style="color: green">Available</span>');
                
                // If the row has content, push it into arrData
                if (row.length > 0) {
                    arrData.push(row);
                }
            }
    
            // Add the rows to the DataTable if there's any data
            if (arrData.length > 0) {
                DTWayBills.fnAddData(arrData);
            }
        }
    }
    

    function onPrintStickers() {

        var nStickers = $("#txtStickernumb").val();
        if (nStickers == "" || nStickers == 0 ) {
            showToast('warning', 'tr', "Please enter number of sticker to generate", "Sticker number");
            return;
        }
        //console.log(arrBarcodes[3]);
        var table = $('#tblPrintStickers');
        var tr; // Variable to store the current row

        table.html("");
        // Loop through the number of <td>s needed
        
        for (var i = 0; i < nStickers; i++) {
            GenerateStickerImage(arrBarcodes[i]);
            // Create a new row if this is the first cell or every third cell
            if (i % 2 === 0) {
                tr = $('<tr></tr>'); // Create a new <tr> element
                table.append(tr); // Append the new row to the table
            }

            // Create and append the <td> to the current row
            var td = $('<td style="padding: 0;word-wrap: break-word;margin-right:3px"><img  style="width: 95%; height: auto;margin-left:5px" src="waybills/'+arrBarcodes[i]+'.png" alt="'+arrBarcodes[i]+'" /> '+ 
                '<span style="margin-left: 15%;font-size: larger;font-weight: 600;">'+arrBarcodes[i]+'</span></td>');
            tr.append(td);
        }

        $("#mdlPrintStickers").modal('show');
    }

    function GenerateStickerImage(strBarcode) {
        let data = {
            process: "getBarcode",
            inBarcode: strBarcode,
        };
        $.ajax({
            type:"POST",
            url:"app_data/service.php",
            beforeSend: function () {
                BlockUI();
            },
            dataType: "json",
            data: $.param(data),
            success: function (data) {
                console.log(data)
            },
            error : OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }
////////////////////////////////////////////////////////
//--------------- Parcel Order  -------------------/
////////////////////////////////////////////////////////

    function addParcelRow() {
        let newID = randomId();
        let a = 'cdType_' + newID;
        let b = 'cbCont_' + newID;

        let newInput = 
        '<div class="row">' +
        '<hr/>' +
                '                              <div class="col-md-3 mb-3">' +
                '                                <select class="form-select inType" id="'+a+'" name="'+a+'"></select>' +
                '                                </div>  ' +
                '                              <div class="col-md-3">' +
                '                                <select class="form-select inContent" id="'+b+'" name="'+b+'">' +
                '                                  <option value="0"> Select Content</option>' +
                '                                </select>' +
                '                            </div>' +
                '                                <div class="col-md-3">' +
                '                                  <div class="input-group input-group-merge">' +
                '                                    <input type="number" id="'+newID+'Length" name="'+newID+'Length" placeholder="Length" class="form-control inLength" >' +
                '                                    <span class="input-group-text">cm</span>' +
                '                                  </div>' +
                '                                  </div>  ' +
                '                                  <div class="col-md-3">' +
                '                                    <div class="input-group input-group-merge">' +
                '                                      <input type="number" id="'+newID+'Width" name="'+newID+'Width" placeholder="Width" class="form-control inWidth" >' +
                '                                      <span class="input-group-text">cm</span>' +
                '                                    </div>' +
                '                                    </div>' +
                '                              <div class="col-md-4">' +
                '                                <div class="input-group input-group-merge">' +
                '                                  <input type="number" id="'+newID+'Height" name="'+newID+'Height" placeholder="Height" class="form-control inHeight" >' +
                '                                  <span class="input-group-text">cm</span>' +
                '                                </div>' +
                '                              </div>' +
                '                              <div class="col-md-4">' +
                '                                  <div class="input-group input-group-merge">' +
                '                                    <input type="number" id="'+newID+'Weight" name="'+newID+'Weight" placeholder="Weight" class="form-control inWeight" >' +
                '                                    <span class="input-group-text">Kg</span>' +
                '                                  </div>' +
                '                              </div>' +
                
                '                              <div class="col-md-3 mb-3">' +
                '                                  <div class="input-group input-group-merge">' +
                '                                    <input type="number" id="'+newID+'Quantity" name="'+newID+'Quantity" placeholder="Quantity" class="form-control inQuantity" >' +
                '                                    <span class="input-group-text">#</span>' +
                '                                  </div>' +
                '                            </div>' +
                '                           <div class="col-md-1">         ' +
                '                               <div class="input-group">' +
                '                                   <button class="btn btn-danger btn-flat delete"><i class="fa fa-trash"></i></button>' +
                '                               </div>' +
                '                           </div' +
                '                          </div>' ;


                cbLookup(3,a,false," Type");
                
                cbLookup(12,b,false," Content");

        return newInput;
    }

    function randomId() {
        const uint32 = window.crypto.getRandomValues(new Uint32Array(1))[0];
        return uint32.toString(16);
    }

    function saveOrder()
    {
        var bDone = true;
        bDone = $("#frmDelivery").valid();
        if (!bDone) {
            $("#frmDelivery").focus();
            return;
        }

        if ($("#txtPrice").val() == "" ) {
            showToast('warning', 'tr', "Please enter delivery price", "Delivery Price");
            return;
        }

        if ($("#cbCityFrom").val() == "0" || ($("#cbCityTo").val() == "0")) {
            showToast('warning', 'tr', "Please select source and destination cities", "Service Type");
            return;
        }

        if ($("#cbPType").val() == "0" || ($("#cbContent").val() == "0")) {
            showToast('warning', 'tr', "Please add atleast 1 package for delivery", "Missing Package");
            return;
        }

        for (var i = 0; i < arrType.length; i++) {
            if (arrType[i].value == '0' ||
            arrLength[i].value == ''||
            arrWidth[i].value == "" ||
            arrHeight[i].value == "" ||
            arrWeight[i].value == ""||
            arrContent[i].value =='0' ) {
            showToast('warning', 'tr', "Please ensure that all package details are filled in for each", "Missing Package info");
            return;
            }
        }

        

        let o = {
            "process": "SaveParcelOrder",
            //Collection details
            txtContactName:  $("#txtContactName").val(),
            txtContactNumber: $("#txtContactNumber").val(),
            txtBldngName: $("#txtBldngName").val(),
            txtAddress:  $("#txtcAddress").val(),
            txtSuburb: $("#txtcSuburb").val(),
            cbProvince:  $("#cbcProvince option:selected").val(),
            //Delivery details
            txtdContactName:  $("#txtdContactName").val(),
            txtdContactNumber: $("#txtdContactNumber").val(),
            txtdBldngName: $("#txtdBldngName").val(),
            txtdAddress:  $("#txtdAddress").val(),
            txtdSuburb: $("#txtdSuburb").val(),
            txtdCity: $("#cbdCity").val(),
            txtdPostal: $("#txtdPostal").val(),
            cbdProvince:  $("#cbdProvince option:selected").val(),
            cbdCountry:  $("#cbdCountry option:selected").val(),

            //Contact
            arrParcelList : JSON.stringify(parcelList()),
            //arrParcelList : parcelList(),
            txtTimeFrom: $("#txtTimeFrom").val(),
            txtTimeTo: $("#txtTimeTo").val(),
            txtParcelNotes: $("#txtcParcelNotes").val(),
            cbService: $("#cbServiceType").val(),
            lblPrice: fPrice,

            //Last work experience
            ClientID: clientID,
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
                //let data = data1[0];
                console.log(data);
                if(data.flag == "true"){
                    Swal.fire(
                        ''+data.title+'',
                        ''+data.msg+'',
                        ''+data.type+''
                    );
                    $("#mdlAssignParcel").modal('hide');
                    $("#frmDelivery")[0].reset();
                    $("#frmDelivery")[0].reset();
                    $("#txtcParcelNotes").val('');
                }else {
                    showToast(data.type,'tr',data.msg,data.title);
                }
            },
            error: OnError,
            complete: function () {
                $("#mdlLoading").modal('hide');
                UnBlockUI();
            }
        });
    }

    function OnClickPlaceOrder(event, objTR) {
        swal.fire({
            title :'Order Place',
            text:'Order has been successfully placed with Ref number LN000215',
            type:'success',
            imageUrl: 'assets/img/illustrations/barcode.png',
            imageWidth: 400,
            imageHeight: 200,
            imageAlt: 'Custom image'
        });
    }

    

    function parcelList()
    {
        var parcelObj = {};
        var arrParcel = new Array();

    

        for (var i = 0; i < arrType.length; i++) {

                parcelObj["Type"] = arrType[i].value;
                parcelObj["Length"] = arrLength[i].value;
                parcelObj["Width"] = arrWidth[i].value;
                parcelObj["Height"] = arrHeight[i].value;
                parcelObj["Weight"] = arrWeight[i].value;
                parcelObj["Content"] = arrContent[i].value;
                parcelObj["Quantity"] = arrQuantity[i].value;
                arrParcel.push(parcelObj);
                parcelObj = {};
        }


        return arrParcel;
    }

    function onChangeContent(inObj) {
        let nCost = calculateDeliveryCost(
            10, 
            $("#cbServiceType").val(),
            $("#cbPType").val(), 
            $("#cbDistace").val(), 
            );
        console.log(nCost);
    }

    function calculateDeliveryCost(weight, serviceType, parcelType, distance) {
        let baseCost, distanceSurcharge;

        const localBaseCost = {
            'PkgEnv': 100,
            'PkgSmlBox': 100,
            'PkgMedBox': 130,
            'PkgLrgBox': 170
        };

        const overnightBaseCost = {
            'PkgEnv': 80,
            'PkgSmlBox': 80,
            'PkgMedBox': 110,
            'PkgLrgBox': 150
        };

        const innerCityBaseCost = {
            'PkgEnv': 130,
            'PkgSmlBox': 130,
            'PkgMedBox': 180,
            'PkgLrgBox': 230
        };

        // Determine base cost based on weight, serviceType, parcelType, and distance
        if (serviceType === 'ExpDlvr') {
            baseCost = localBaseCost[parcelType];
        } else if (serviceType === 'OvnDlvr' && distance === 'DistLocal') {
            baseCost = overnightBaseCost[parcelType];
        } else if (serviceType === 'OvnDlvr' && distance === 'DistInner') {
            baseCost = innerCityBaseCost[parcelType];
        }

        // Calculate distance surcharge if applicable
        distanceSurcharge = (distance > 30) ? 2 * (distance - 30) : 0;

        // Calculate total delivery cost
        const totalCost = baseCost + distanceSurcharge;

        return totalCost;
    }




////////////////////////////////////////////////////////
//--------------- Parcel Orders  -------------------/
////////////////////////////////////////////////////////
    let DTParcels;

    function onClickGetParcel() {
        loadParcel();
    }

    function tblParcel() {
        var arrCols = [
            { "sTitle": "RID","bVisible" : false},
            { "sTitle": "Quotation" },
            { "sTitle": "Price" },
            { "sTitle": "#Night" },
            { "sTitle": "Date Logged" },
            { "sTitle": "Status" },
            { "sTitle": "View" }
        ];
        DTParcels = $("#tblParcels").dataTable({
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

    function OnContentsRowDoubleClicked(event, objTR) {
        $(event.target).parent().parent().find("td").removeClass('selected');
        $(event.target).parent().find("td").addClass('selected');
        var rowData = DTParcels.fnGetData(objTR);
        //console.log(JSON.stringify(rowData));
        if (rowData && rowData.length > 0) {
            var nRID = rowData[0];
            window.location.assign("parcel_view.html?id="+nRID+"");
            //onClickViewClient(nRID);
        }
    }

    function loadParcel() {
        let data = {
            process: "getParcel",
            parcelID: 0,
            nDriverID: 0,
            updateID: appUserID,
        };
        $.ajax({
            type:"POST",
            url:"app_data/service.php",
            beforeSend: function () {
                BlockUI();
            },
            dataType: "json",
            data: $.param(data),
            success: onSuccessLoadParcel,
            error : OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    function onSuccessLoadParcel(data) {
        console.log(data);
        if (data && data.length > 0) {
            arrMemeberData = data;
            var arrData = new Array();
            var row;
            for (var i = 0; i < data.length; i++) {
                row = new Array();
                var item = data[i];
                if (item.ClientRID == inID) {
                    row.push(item.RID);
                    // row.push(item.BusinessLogged);
                    row.push(item.cContactName);
                    row.push(item.cContactNumber);
                    row.push(item.Parcels);
                    row.push(item.DateCaptured);           
                    row.push(item.strStatus); 
                    row.push(item.PodRID ? '<button class="btn btn-info" onclick="loadParcelPOD('+item.RID+',\''+appUserID+'\')" >View</button>' : 'None'); 
                }
                        
                if(row.length != 0)
                    arrData.push(row);
            }

            DTParcels.fnClearTable();
            if(arrData.length > 0)
                DTParcels.fnAddData(arrData);
        }
    }

    
    function onClickGetClient(inClientID) {

        let data = {
            process: "getBusinessContact",
            inID: inClientID,
            updateID: -1,
        };
        console.log(data)
        $.ajax({
            type:"POST",
            beforeSend: function () {
                BlockUI();
            },
            url:"app_data/service.php",
            dataType: "json",
            data: $.param(data),
            success: onSuccessGetClient,
            error: OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    function onSuccessGetClient(data) {
        console.log(data);
        let item = data[0];
        if (item) {
            $('#cbdCity option').remove().append('<option selected value="0">Select</option>');
            $("#txtdContactName").val(item.strName);
            $("#txtdContactNumber").val(item.Contact);
            $("#txtdEmail").val(item.Email);
            $("#txtdBldngName").val(item.buildinName);
            $("#txtdAddress").val(item.Address);
            $("#txtdSuburb").val(item.Suburb);
            $("#txtdPostal").val(item.Postal);
            $("#cbdProvince option:selected").val(item.Province).change();
            $("#cbdCity").append('<option value="'+item.City+'">'+item.strCity+'</option>');
            $("#cbdCountry option:selected").val(item.Country).change();
            nCatA = parseFloat(item.CatA);
            nCatB = parseFloat(item.CatB);
            nCatC = parseFloat(item.CatC);
            nCatD = parseFloat(item.CatD);
            strRisk = parseFloat(item.strRisk);
            onDisableForm("frmDelivery",true);
        }
        
    }


    let fPrice = 0;
    function calcPrice(inVal) {
        arrWeight = document.getElementsByClassName("inWeight");
        nPriceTotal= 0.00;
        $("#lblTotalCost").html("");
        console.log(arrWeight.length);
        for (var i = 0; i < arrWeight.length; i++) {

            nPriceTotal += parseFloat(priceCat(arrWeight[i].value));
        }

        fPrice = nPriceTotal ? Nan = '<span style="color :red ">Price Category Not set </span> ' : addDecimals(nPriceTotal);
        fPrice = strRisk == "high" ? (nPriceTotal + (nPriceTotal*0.45)) : nPriceTotal;
        $("#lblTotalCost").html(fPrice);
    }

    let nPriceTotal = 0;
    function priceCat(inVal) {
        const priceRanges = [
            { min: 0, max: 0.1, category: "0" },
            { min: 0.2, max: 5, category: nCatA },
            { min: 6, max: 14, category: nCatB },
            { min: 15, max: 20, category: nCatC },
            { min: 21, max: 30, category: nCatD }
        ];

        let nPrice = NaN;

        for (const range of priceRanges) {
            if (inVal >= range.min && inVal <= range.max) {
                nPrice = range.category;
                break;
            }
        }

        return nPrice;
    }

    
