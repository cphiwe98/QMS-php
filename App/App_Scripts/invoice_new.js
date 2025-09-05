let vhlTableContents,DTClient,inID = 0,inWorkID = 0;
let DTEmpDocs,DTTokens,nPrice = 0;
let query ;
$(document).ready(function(e) {
    query = getParams(document.location.search);
    checkSession();
    SetupProfile();
    
    

    
    // //Update Personal Info
    $(".parNav").on("click", function (e) { e.preventDefault(); OnClickButtons(this); });
    //Barcode
    $("#btnBarcode").on("click", function (e) { e.preventDefault(); loadBarcode(); });

    // Parcel Order
    $("#btnSaveInvoice").on("click", function (e) { e.preventDefault(); saveInvoice(); });
    $("#liParcelActivity").on("click", function (e) { e.preventDefault(); onClickGetParcel(); });
    $(document).on("dblclick", "#tblParcels tbody tr", function (event) { OnContentsRowDoubleClicked(event, this); });

    //$("#cbService").on("change", function (e) { e.preventDefault(); onChangeService(this.value); });
    //$("#btnPreviewInvoice").on("click", function (e) { e.preventDefault(); onClickPreviewInvoice(); });
    $("#btnPreviewInvoice").on("click", function (e) {
        e.preventDefault();
        $("#divNewInvoice").addClass("hidden")
        $("#divInvoicePreview").removeClass("hidden")
    });
    $("#btnEditInvoice").on("click", function (e) {
        e.preventDefault();
        $("#divInvoicePreview").addClass("hidden")
        $("#divNewInvoice").removeClass("hidden")
    });

    $("#cbBankAcc").on("change", function (e) { e.preventDefault(); 
        $("#lblBank").html(this.value); 
    });

    // Parcel adding 
    var max_fields = 20;
    var wrapper = $(".divParcel");
    var add_button = $(".add_parcel");

    var x = 1;
    $(add_button).click(function (e) {
        e.preventDefault();
        if (x < max_fields) {
            x++;
            $("#lblTotalCost").html(nPrice*x)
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
});

////////////////////////////////////////////////////////
//--------------- Page Setup  --------------------/
////////////////////////////////////////////////////////

    function SetupProfile() {

        getCombo('vwbusinessall'
        ,'bizrid'
        ,'BizName'
        ,'cbBizName'
        ,false
        ,'Business');

        getCombo('sys_bank'
            ,'Account'
            ,'Bank'
            ,'cbBankAcc'
            ,false
            ,'Bank Acc');

        cbLookup(11,"Cities",true," City");
        cbLookup(12,"cbContent",false," Content");
        cbLookup(8,"cbBizType",false," Company types");
        cbLookup(3,"cbPType",false," Type");
        cbLookup(10,"cbService",false," Service");
        LoadClient();

        if(!query.id){
            inID = 0;
        }else {
            inID = query.id;
            onGetInvoice(inID);
        }
    }



////////////////////////////////////////////////////////
//--------------- Business Details  -------------------/
////////////////////////////////////////////////////////


    let arrClient = new Array();
    let Client;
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
        //console.log(Client);
        if(arrClient.length>0){
            
            clientID = inID;
            $("#txtBizName").val(Client.BizName);
            $("#txtTradingName").val(Client.Trading);
            $("#cbBizType").val(Client.Type).change();
            $("#txtCouriers").val(Client.Courier);
            $("#txtAddress,#txtcAddress").val(Client.BizAddress);
            $("#txtSuburb,#txtcSuburb").val(Client.Town);
            $("#txtCity,#txtcCity").val(Client.City);
            $("#txtPosta,#txtcPostall").val(Client.Postal);
            $(".Province").val(Client.Province).change();
            $("#cbCountry").val(Client.Country).change();
            $("#txtNotes").val(Client.NotesBiz);

            //Contact
        $("#txtfirstname").val(Client.FirstName);
        $("#txtContactName").val(Client.FirstName+' '+Client.LastName);
            $("#txtLastname").val(Client.LastName);
            $("#txtContact,#txtContactNumber").val(Client.Contact);
            $("#txtEmail").val(Client.Email);
            $("#txtContactNotes").val(Client.Notes);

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
            //loadTokens();
        }
    }

    function viewClient() {
        //console.log(Client);

        $("#txtName").val(Client.Name);
        $("#txtContact").val(Client.Contact);
        $("#txtEmail").val(Client.Email);
        $("#txtCompany").val(Client.Company);
        $("#txtAddress").val(Client.Address);
        //viewNotes();

        $("#mdlClient").modal('show',{
            backdrop: 'static',
            keyboard: false  // to prevent closing with Esc button
        });
    }

////////////////////////////////////////////////////////
//--------------- Generate Barcode --------------------/
////////////////////////////////////////////////////////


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

////////////////////////////////////////////////////////
//--------------- Parcel Order  -------------------/
////////////////////////////////////////////////////////

    function addParcelRow() {
        let newID = randomId();
        let a = 'cdType_' + newID;
        let b = 'cbCont_' + newID;

        let newInput = '<div class="row mt-2">' +
                '                              <div class="col-md-2">' +
                '                                <select class="form-select inType" id="'+a+'" name="'+a+'"></select>' +
                '                                </div>  ' +
                '                                   <div class="col-md-2">' +
                '                                <select class="form-select inContent" id="'+b+'" name="'+b+'">' +
                '                                </select>' +
                '                            </div>' +
                '                              <div class="col-md-4 mb-3">' +
                '                            <input class="form-control inDescription" type="text" id="txtDescription" placeholder="description" />' +
                '                        </div>' +
                '                        <div class="col-md-1 mb-2">' +
                '                          <input class="form-control inQuantity" type="number" id="txtQuantity" placeholder="Quantity" />' +
                '                       </div>' +
                '                        <div class="col-md-2 mb-2">' +
                '                          <input class="form-control inPrice" type="number" id="txtPrice" placeholder="Price" />' +
                '                       </div>' +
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

    function addInvoiceLine(strType,strContent,strDesc,nPrice,nNumber) {
        let newInput = '<tr> '+
        '<td class="no">' + nNumber + '</td> '+
        '        <td> '+
        '        <h3>' + strType + ' - ' + strContent + '</h3> '+
        '        ' + strDesc + ' | ' + nNumber + ' '+
        '    </td> '+
        '        <td class="unit">' + nPrice + '</td> '+
        '        <td class="total">' + nPrice + '</td> '+
        '    </tr>' ;

        return newInput;
    }

    function randomId() {
        const uint32 = window.crypto.getRandomValues(new Uint32Array(1))[0];
        return uint32.toString(16);
    }

    var nTotalPrice = 0,nItemNumber = 0;
    function saveInvoice()
    {

        let o = {
            process: "SaveInvoice",
            nInvID :  inID,
            cbBizName:  $("#cbBizName").val(),
            cbCityFrom:  $("#cbCityFrom").val(),
            cbCityTo:  $("#cbCityTo").val(),
            cbService:  $("#cbService").val(),
            dInvDateDue:  $("#dInvDateDue").val(),
            dInvDateInvoiced:  $("#dInvDateCreated").val(),
            nTotalPrice :  totalPrice,
            nItemNumber :  parcelList().length,

            //Contact
            arrParcelList : JSON.stringify(parcelList()),
            txtInvoiceNotes: $("#txtInvoiceNotes").val(),
            txtBankDetails: $("#cbBankAcc").val(),
            inType: 2,
            updateBy: appUserID
        };


        console.log(o);

        

        $.ajax({
            type: "POST",
            url: "app_data/service.php",
            data: $.param(o),
            dataType: "json",
            success: function (data) {
                //let data = data1[0];
                console.log(data);
                if(data.flag == "true"){
                    Swal.fire(
                        ''+data.title+'',
                        ''+data.msg+'',
                        ''+data.type+''
                    );
                    $("#mdlInvoice").modal('hide');
                    $("#cbBizName").val(0).change();
                    $("#cbService").val(0).change();
                    $("#cbCityFrom").val(0).change();
                    $("#cbCityTo").val(0).change();
                    $("#txtInvoiceNotes").val("");
                    $(".divParcel").html("");
                }else {
                    showToast(data.type,'tr',data.msg,data.title);
                }
            },
            error: OnError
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


    var arrType = document.getElementsByClassName("inType");
    var arrDescription = document.getElementsByClassName("inDescription");
    var arrQuantity = document.getElementsByClassName("inQuantity");
    var arrPrice = document.getElementsByClassName("inPrice");
    var arrContent = document.getElementsByClassName("inContent");


    function parcelList()
    {
        var parcelObj = {};
        var arrParcel = new Array();

    

        for (var i = 0; i < arrType.length; i++) {

                parcelObj["Type"] = arrType[i].value;
                parcelObj["Description"] = arrDescription[i].value;
                parcelObj["Quantity"] = arrQuantity[i].value;
                parcelObj["Price"] = arrPrice[i].value;
                parcelObj["Content"] = arrContent[i].value;
                arrParcel.push(parcelObj);
                parcelObj = {};
                
        }

        return arrParcel;
    }

////////////////////////////////////////////////////////
//--------------- Parcel Orders  -------------------/
////////////////////////////////////////////////////////
    let DTParcels;

    function onClickPreviewInvoice() {
        //arrType = arrDescription = arrQuantity = arrPrice = arrContent = [];
        let bChecker = false;

            if ($("#cbBizName").val() == "0"  || $("#cbService").val() == "0"
                || $("#cbCityFrom").val() == "0"  || $("#cbCityTo").val() == "0"
            ) {
                showToast('info', 'tc', "Please ensure that client details and items are selected", "Client Details");
                return;
            }
        
            if ($("#cbBankAcc").val() == "0") {
                showToast('warning', 'tc', "Please bank account", "Bank Account");
                return;
            }
             if ($("#dInvDateCreated").val() == "" || $("#dInvDateDue").val() == "") {
                showToast('warning', 'tr', "Please set invoice dates", "Invoice Date");
                return;
            }
            if ($("#dInvDateCreated").val() > $("#dInvDateDue").val()) {
                showToast('warning', 'tr', "Invoice date created cannot be after Due date", "Invoice Date");
                return;
            }
        for (var i = 0; i < arrType.length; i++) {
            if (arrType[i].value == "0"  || arrDescription[i].value == " "
                || arrPrice[i].value == " "  || arrContent[i].value == "0" || arrQuantity[i].value == " "
            ) {
                showToast('warning', 'tc', "Please ensure that invoice items are filled in", "Missing Values");
                bChecker = true;
                break;
            }
            
        }

        if(bChecker)
            return;

        var d = new Date();

        var month = d.getMonth()+1;
        var day = d.getDate();

        var curDate = day +'/'+ (month<10 ? '0' : '') + month + '/'  +d.getFullYear();
        //console.log(curDate)
        $("#lblCmpName").html($("#cbBizName  option:selected").text())
        $("#lblNote").html($("#txtInvoiceNotes").val())
        $("#lblDateInvoices").html($("#dInvDateCreated").val());
        $("#lblInvDateDue").html($("#dInvDateDue").val());
        $(".cbBankAcc").html($("#cbBankAcc").val());
        $("#mdlInvoice").modal('show');
        $("#lblServiceType").html($("#cbService  option:selected").text());
        invoiceItmes();
    }

    let totalPrice = 0;
    function invoiceItmes()
    {
        
        var arrParcel = new Array();
        totalPrice = 0;
        var arrType = document.getElementsByClassName("inType");
        var arrContent = document.getElementsByClassName("inContent");
        var arrQuantity = document.getElementsByClassName("inQuantity");
        var arrPrice = document.getElementsByClassName("inPrice");
        var arrDesc = document.getElementsByClassName("inDescription");

        $("#tblInvPreview").html('');
        for (var i = 0; i < arrType.length; i++) {
            //$('#tblInvPreview').
            //   console.log(arrType[i].text);
                var selectedType = arrType[i].options[arrType[i].selectedIndex];
                var selectedContent = arrContent[i].options[arrContent[i].selectedIndex];
                var selectedType = selectedType.textContent;
                var selectedContent = selectedContent.textContent;
                
                $("#tblInvPreview").append(
                    '<tr><td class="no">0'+parseInt(i+ 1)+'</td> '+
                    
                    '<td>'+
                    '  <h3>'+selectedType+' - '+selectedContent+'</h3>'+
                    '  <span id="lblContent">'+arrDesc[i].value+'</span>'+
                '</td>'+
                ' <td class="unit">R'+arrPrice[i].value+'</td>'+
                '<td class="qty">'+arrQuantity[i].value+'</td> '+
                    '<td class="total">R'+arrPrice[i].value+'</td></tr>'
                );
                totalPrice += parseFloat(arrPrice[i].value) ;
        }

        $("#lblSubTotal").html('R'+addSpaceForThousands(addDecimals(totalPrice)));
        $("#lblGrandTotal").html('R'+addSpaceForThousands(addDecimals(totalPrice)));

        return arrParcel;
    }


////////////////////////////////////////////////////////
//--------------- Parcel Orders  -------------------/
////////////////////////////////////////////////////////

    function onGetInvoice(nID) {
        let data = {
            "process": "getManualInvoices",
            invID : nID
        };
        $.ajax({
            type:"POST",
            beforeSend: function () {
                BlockUI();
            },
            url:"app_data/service.php",
            dataType: "json",
            data: $.param(data),
            success: onSuccessGetManualInvoice,
            error: OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    function onSuccessGetManualInvoice(data) {
        console.log(data);
        let item = data[0];
        let invItems = data["arrItems"]
        if(item){
            $("#cbBizName").val(item.ClientID).change();
            $("#cbService").val(item.ServiceID).change();
            $("#cbCityFrom").val(item.CityFrom).change();
            $("#cbCityTo").val(item.CityTo).change();
            $("#dInvDateCreated").val(item.DateInvoiced)
            $("#dInvDateDue").val(item.DateDue)
            $("#txtInvoiceNotes").val(item.Notes)
            
            if(invItems){
                

                $("#cbPType").val(invItems[0].TypeID).change();
                $("#cbContent").val(invItems[0].ContentID).change();
                $("#txtDescription").val(invItems[0].Description);
                $("#txtPrice").val(invItems[0].Price);
                for (var i = 1; i < invItems.length; i++) {
                    let newID = randomId();
                    let a = 'cdType_' + newID;
                    let b = 'cbCont_' + newID;

                    $(".divParcel").append(
                        '<div class="row"> '+
                            '<div class="col-md-2"> '+
                                '<select class="form-select inType" id="'+ a +'" name="'+ a +'"><option value="'+invItems[i].TypeID+'"> '+invItems[i].TYPE+'</option></select> '+
                                '</div>   '+
                            '<div class="col-md-2"> '+
                            '<select class="form-select inContent" id="'+ b +'" name="'+ b +'"> '+
                                '<option value="'+invItems[i].ContentID+'"> '+invItems[i].Content+'</option> '+
                            '</select> '+
                        '</div> '+
                        '<div class="col-md-3 mb-3"> '+
                            '<input class="form-control inDescription" type="text" id="txtDescription" placeholder="description" value="'+invItems[i].Description+'" /> '+
                        '</div> '+
                        '<div class="col-md-2 mb-2"> '+
                            '<input class="form-control inQuantity" type="number" id="txtQuantity" placeholder="Quantity" value="'+invItems[i].Price+'"/> '+
                        '</div> '+
                        '<div class="col-md-2 mb-2"> '+
                            '<input class="form-control inPrice" type="number" id="txtPrice" placeholder="Price" value="'+invItems[i].Price+'"/> '+
                        '</div> '+
                        ' div class="col-md-1">         ' +
                '     div class="input-group">' +
                '         button class="btn btn-danger btn-flat delete"><i class="fa fa-trash"></i></button>' +
                '     /div>' +
                ' /div' +
                    '</div> '
                        );
                    // totalPrice += parseFloat(invItems[i].Price) ;
                }
            }
            
        }
    }
