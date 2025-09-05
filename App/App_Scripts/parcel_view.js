let vhlTableContents,DTClient,inID = 0,inWorkID = 0;
let DTEmpDocs,DTTokens;
$(document).ready(function(e) {
    checkSession();
    let query = getParams(document.location.search);

    inID = query.id;

    
    SetupProfile();
    // //Update Personal Info
    $("#btnEditClient").on("click", function (e) { e.preventDefault(); viewClient(); });
    $("#btnSaveButtons").on("click", function (e) { e.preventDefault(); onClickUpdateToken(); });
    $("#btnSaveButtons").on("click", function (e) { e.preventDefault(); onClickUpdateToken(); });
    
    $(".parNav").on("click", function (e) { e.preventDefault(); OnClickButtons(this); });
    $("#btnAllocateParcel").on("click", function (e) { e.preventDefault(); onAllocateParcel(); });
    
    
    $("#btnPlaceOrder").on("click", function (e) { e.preventDefault(); saveOrder(); });
    
    // //Print Waybill
    $("#btnPrintWaybill").on("click", function (e) { e.preventDefault();printResult('divPrntWaybill'); });
    $("#cbWaybill").on("change", function (e) { e.preventDefault(); onChangeAllocation(this.value); });

    $("#btnNewNote").on("click", function (e) { e.preventDefault(); onClickAddNote(); });
    $("#btnUpdateParcelStatus").on("click", function (e) { e.preventDefault(); onUpdateParcelStatus(); });
    //Dynamix ()
    var max_fields = 20;
    var wrapper = $(".divParcel");
    var add_button = $(".add_parcel");

    var x = 1;
    $(add_button).click(function (e) {
        e.preventDefault();
        if (x < max_fields) {
            x++;
            //$(wrapper).append('<div><input type="text" name="mytext[]"/><a href="#" class="delete">Delete</a></div>'); //add input box
            $(wrapper).append(addExposureInput()); //add input box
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
    });

    $("#divActivity").hide();
    $("#divWaybill").hide();
});



    function SetupProfile() {
        cbLookup(2,"cbdCountry",false,"Country");
        cbLookup(1,"Province",true," Province");
        cbLookup(3,"cbPType",false," Type");
        cbLookup(12,"cbContent",false," Content");
        cbLookup(10,"cbService",false," Service");
        cbLookup(23,"cbParcelStatus",false," Status");
        loadParcel();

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
                $("#liParcelActivity").removeClass("active");
                $("#liParcelWaybill").removeClass("active");
                $("#liParcelSum").addClass("active");
                $("#divActivity").hide();
                $("#divSummary").show();
                $("#divWaybill").hide();
                break;
            case "liParcelActivity":
                $("#liParcelSum").removeClass("active");
                $("#liParcelWaybill").removeClass("active");
                $("#liParcelActivity").addClass("active");
                $("#divActivity").show();
                $("#divSummary").hide();
                $("#divWaybill").hide();
                viewNotes(inID,ParcelNote,"divParcelNotes");
                getParcelActivity(inID,"divParcelAudit");
                break;
            case "liParcelWaybill":
                $("#liParcelSum").removeClass("active");
                $("#liParcelActivity").removeClass("active");
                $("#liParcelWaybill").addClass("active");
                $("#divActivity").hide();
                $("#divSummary").hide();
                $("#divWaybill").show();
                break;    
            default:
                break;
        }

    }

    function onClickAddNote() {
        addNote("txtComments",ParcelNote,inID);
        viewNotes(inID,ParcelNote,"divParcelNotes");
    }

////////////////////////////////////////////////////////
//--------------- Profile  --------------------/
////////////////////////////////////////////////////////

    function loadParcel() {
        let data = {
            process: "getParcel",
            parcelID: inID,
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
        let item = data.arParcels;
        let parcel = data[0];
        if(parcel){
            $("#imgWaybill").attr("src", "waybills/"+parcel.Waybill+".png");
            clientID = parcel.ClientRID;
            $(".lblWaybill").text(parcel.Waybill);
            $("#txtContactName").val(parcel.cContactName);
            $("#txtContactNumber").val(parcel.cContactNumber);
            $("#txtBldngName").val(parcel.cBuilding);
            $("#txtAddress").val(parcel.cAddress);
            $("#txtSuburb").val(parcel.cSuburb);
            $("#txtCity").val(parcel.cTown);
            $("#txtPostal").val(parcel.cPostal);
            $("#lblPrice").html(parcel.DeliveryPrice);
            $("#lblTotalPrice").html(parseFloat(parcel.DeliveryPrice));
            $("#lblService").html(parcel.ServiceDesc);
            $("#cbProvince").val(parcel.cProvince).change();

            $("#txtdContactName").val(parcel.dContactName);
            $("#txtdContactNumber").val(parcel.dContactNumber);
            $("#txtdBldngName").val(parcel.dBuilding);
            $("#txtdAddress").val(parcel.dAddress);
            $("#txtdSuburb").val(parcel.dSuburb);
            $("#txtdCity").val(parcel.dTown);
            $("#txtdPostal").val(parcel.dPostal);
            $("#cbdProvince").val(parcel.dProvince).change();
            $("#cbdCountry").val(parcel.dCountry).change();

            //console.log(data.arParcels);
            
            // 1st row
            $("#cbPType").val(item[0].TypeRID).change();
            $("#txtLength").val(item[0].Length);
            $("#txtWidth").val(item[0].Width);
            $("#txtHeight").val(item[0].Height);
            $("#txtWeight").val(item[0].Weight);
            $("#txtQuantity").val(item[0].Quantity);
            $("#cbContent").val(item[0].ContentRID).change();
            
            $(".trGoods").append(
                onLoadGoodTable(
                    item[0].TypeDesc,
                    item[0].Quantity,
                    item[0].Weight,
                    item[0].Length,
                    item[0].Width,
                    item[0].Height));
            $(".trItems").append(
                onLoadItemsTable(
                    item[0].TypeDesc,
                    item[0].Weight,
                    item[0].Length,
                    item[0].Width,
                    item[0].Height,
                    item[0].Quantity));
        for (let i = 1; i < item.length; i++) {
            $(".divParcel").append(addParcelInput(item[i].TypeRID,item[i].TypeDesc,item[i].Length,item[i].Width,item[i].Height,item[i].Weight,item[i].Quantity,item[i].ContentRID,item[i].ContentDesc))
            $(".trItems").append( onLoadItemsTable(
                item[i].TypeDesc,
                item[i].Weight,
                item[i].Length,
                item[i].Width,
                item[i].Height,
                item[i].Quantity));
            $(".trGoods").append(onLoadGoodTable(item[i].TypeDesc,item[i].Weight,"00",item[i].Length,item[i].Width,item[i].Height));

            }

        $("#txtParcelNotes").val(parcel.Notes);
        }
        
        $(".lblCompanyAcc").html(parcel.nClientAcc);
        $(".lblCompanyName").html(parcel.BusinessLogged);
        $(".lblDestination").html(parcel.dBuilding);
        $(".lblIssuedDate").html(parcel.DateCreated);
        $(".lblIssuedBy").html(parcel.CapturedBy);
        $(".lblNumberOfItems").html(parcel.Parcels);
        $(".lblService").html(parcel.ServiceDesc);
        $(".lblWaybillNum").html(parcel.dBuilding);
        $(".lblSenderName").html(parcel.cContactName);
        $(".lblSenderProvince").html(parcel.strcProvince);
        $(".lblSenderEmail").html(parcel.cEmail);
        $(".lblReceiverEmail").html(parcel.cEmail);
        $(".lblReceiverName").html(parcel.dContactName);
        $(".lblSenderContact").html(parcel.cContactNumber);
        $(".lblReceiverContact").html(parcel.dContactNumber);
        $(".lblReceiverCity").html(parcel.dTown);
        $(".lblReceiverPostal").html(parcel.dPostal);
        $(".lblReceiverProvince").html(parcel.strcProvince);
        $(".lblReceiverCountry").html(parcel.strdCountry);
        $(".lblSenderAddress").html(parcel.cAddress);
        $(".lblDestinationAddress").html(parcel.dBuilding +', '+ parcel.dAddress
            +', '+ parcel.dSuburb
            +', '+ parcel.dTown
            +', '+ parcel.dProvince);
        $(".lblSenderNotes").html(parcel.Notes);
        if(parcel.Waybill == "Not Yet Allocated"){
            $(".imgWaybill").text(parcel.Waybill);
        }else{
            loadBarcodeImage(parcel.Waybill);
        }
        
    }

    function onLoadGoodTable(strPkg,nQty,nKilo,nLen,nWidth,nHeight) {
        return '<tr>'+
            '<td><span>'+strPkg+'</span> </td>'+
            '<td><span>'+nQty+'</span></td>'+
            '<td><span>'+nKilo+'</span></td>'+
            '<td><span>'+nLen+'</span></td>'+
            '<td><span>'+nWidth+'</span></td>'+
            '<td><span>'+nHeight+'</span></td>'+
        '</tr>';
    }

    function onLoadItemsTable(strPkg,nKg,nLen,nWidth,nHeight,nQuantity) {
        return '<tr>'+
            '<td><span>'+strPkg+'</span> </td>'+
            '<td><span>'+nKg+'</span></td>'+
            '<td><span>'+nLen+'</span></td>'+
            '<td><span>'+nWidth+'</span></td>'+
            '<td><span>'+nHeight+'</span></td>'+
            '<td><span>'+nQuantity+'</span></td>'+
            '<td><button onClick="onScanItems('+nQuantity+')" class="btn btn-info"><i class="fa fa-barcode"> Allocate Stickers</i></button></span></td>'+
        '</tr>';
    }
    let imgBarcode,imgQRcode;


    function loadBarcodeImage(strBarcode) {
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
            success: onSuccessloadBarcodeImage,
            error : OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    function onSuccessloadBarcodeImage(data) {
        let item = data[0];
        //console.log(item.html,item.img);
        return $(".imgWaybill").html('<img style="float: right;" class="barcodeImg" width="250px" height="70px" alt="Waybill" src="waybills/'+item.img+'" />');
    }

    function onScanItems(inID) {

        let o = {
            process: "generateStickers",
            nSticker : inID
        };
    
    
        console.log(o);
    
        $.ajax({
            type: "POST",
            url: "app_data/service.php",
            data: $.param(o),
            dataType: "json",
            success: onSuccessGenerateStickers,
            error: OnError
        });

        
    }

    function onSuccessGenerateStickers(data) {
        console.log(data);

        $('#mdlScanBarcode').modal('show',
            'handleUpdate',{
                backdrop: 'static',
                keyboard: false
            });

    }
    function generateStickers() {
        
        // if ($("#cbParcelStatus").val() == "0") {
        //     showToast('warning', 'tr', "Please select status", "Status missing");
        //     return;
        // }

        let o = {
            process: "generateStickers",
            nSticker : 5
        };
    
    
        console.log(o);
    
        $.ajax({
            type: "POST",
            url: "app_data/service.php",
            data: $.param(o),
            dataType: "json",
            success: onSuccessGenerateStickers,
            error: OnError
        });
    }
////////////////////////////////////////////////////////
//--------------- Parcel Additions --------------------/
////////////////////////////////////////////////////////

    function addExposureInput() {
        let newID = randomId();
        let a = 'cdType_' + newID;
        let b = 'cbCont_' + newID;

        let newInput = '<div class="row mt-2">' +
                '                              <div class="col-md-1">' +
                '                                <select class="form-select inType" id="'+a+'" name="'+a+'"></select>' +
                '                                </div>  ' +
                '                                <div class="col-md-2">' +
                '                                  <div class="input-group input-group-merge">' +
                '                                    <input type="number" id="txtLength" name="txtLength" placeholder="Length" class="form-control inLength" >' +
                '                                    <span class="input-group-text">cm</span>' +
                '                                  </div>' +
                '                                  </div>  ' +
                '                                  <div class="col-md-2">' +
                '                                    <div class="input-group input-group-merge">' +
                '                                      <input type="number" id="txtWidth" name="txtWidth" placeholder="Width" class="form-control inWidth" >' +
                '                                      <span class="input-group-text">cm</span>' +
                '                                    </div>' +
                '                                    </div>' +
                '                              <div class="col-md-2">' +
                '                                <div class="input-group input-group-merge">' +
                '                                  <input type="number" id="txtHeight" name="txtHeight" placeholder="Height" class="form-control inHeight" >' +
                '                                  <span class="input-group-text">cm</span>' +
                '                                </div>' +
                '                              </div>' +
                '                              <div class="col-md-2">' +
                '                                  <div class="input-group input-group-merge">' +
                '                                    <input type="number" id="txtWeight" name="txtWeight" placeholder="Weight" class="form-control inWeight" >' +
                '                                    <span class="input-group-text">kg</span>' +
                '                                  </div>' +
                '                              </div>' +
                '                              <div class="col-md-2">' +
                '                                <select class="form-select inContent" id="'+b+'" name="'+b+'">' +
                '                                  <option value="0"> Select Content</option>' +
                '                                </select>' +
                '                            </div>' +
                '                           <div class="col-md-1">         ' +
                '                               <div class="input-group">' +
                '                                   <button class="btn btn-danger btn-flat delete"><box-icon animation="tada" size="xs" type="solid" color="white" name="trash-alt"></button>' +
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

    function addParcelInput(typID,typDes,len,wid,hei,wei,qty,contID,contDesc) {
        let newID = randomId();
        let a = 'cdType_' + newID;
        let b = 'cbCont_' + newID;

        let newInput = '<div class="row mt-2">' +
                '                              <div class="col-md-2">' +
                '                                <select class="form-select inType" id="'+a+'" name="'+a+'"><option value="'+typID+'">'+typDes+'</option></select>' +
                '                                </div>  ' +
                '                              <div class="col-md-2">' +
                '                                <select class="form-select inContent" id="'+b+'" name="'+b+'">' +
                '                                  <option value="'+contID+'">'+contDesc+'</option>' +
                '                                </select>' +
                '                            </div>' +
                '                                <div class="col-md-2">' +
                '                                  <div class="input-group input-group-merge">' +
                '                                    <input type="number" id="txtLength" value="'+len+'" name="txtLength" placeholder="Length" class="form-control inLength" >' +
                '                                    <span class="input-group-text">cm</span>' +
                '                                  </div>' +
                '                                  </div>  ' +
                '                                  <div class="col-md-2">' +
                '                                    <div class="input-group input-group-merge">' +
                '                                      <input type="number" id="txtWidth" value="'+wid+'" name="txtWidth" placeholder="Width" class="form-control inWidth" >' +
                '                                      <span class="input-group-text">cm</span>' +
                '                                    </div>' +
                '                                    </div>' +
                '                              <div class="col-md-2">' +
                '                                <div class="input-group input-group-merge">' +
                '                                  <input type="number" id="txtHeight" value="'+hei+'" name="txtHeight" placeholder="Height" class="form-control inHeight" >' +
                '                                  <span class="input-group-text">cm</span>' +
                '                                </div>' +
                '                              </div>' +
                '                              <div class="col-md-1">' +
                '                                  <div class="input-group input-group-merge">' +
                '                                    <input type="number" id="txtWeight" value="'+wei+'" name="txtWeight" placeholder="Weight" class="form-control inWeight" >' +
                '                                    <span class="input-group-text">kg</span>' +
                '                                  </div>' +
                '                              </div>' +
                '                               <div class="col-md-1">' +
                '                                    <input type="text" value="'+qty+'" placeholder="Quantity" class="form-control inQuantity" >' +
                '                                  </div>' +
                '                              </div>';
                ;


                // cbLookup(3,a,false," Type");

                // getComboID("business_parcels"
                //     ,"RID"
                //     ,"ParcelID"
                //     ,b
                //     ,"BizID"
                //     ,'1'
                //     ,false," content");

        return newInput;
    }


    function onUpdateParcelStatus()
    {
    
        if ($("#cbParcelStatus").val() == "0") {
            showToast('warning', 'tr', "Please select status", "Status missing");
            return;
        }
        let o = {
            process: "updateParcelStatus",
            ParcelID : inID,
            nStatusID : $("#cbParcelStatus").val(),
            strNotes : $("#actionNotes").val(),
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
                if(data.flag){
                    Swal.fire(
                        ''+data.title+'',
                        ''+data.msg+'',
                        ''+data.type+''
                    );
                    $('#mdlActionStatus').modal('toggle'); 
                    SetupProfile();
                }else {
                    showToast(data.type,'tr',data.msg,data.title);
                }
            },
            error: OnError
        });
    }
////////////////////////////////////////////////////////
//--------------- My Parcel   --------------------/
////////////////////////////////////////////////////////

    function saveOrder()
    {

        if ($("#cbType_12").val() == "0" || ($("#cdExpo_12").val() == "0")) {
            showToast('warning', 'tr', "Please select atleast 1 exposure and exposure type", "Exposure");
            return;
        }

        let o = {
            "process": "SaveParcelOrder",
            //Collection details
            txtContactName:  $("#txtContactName").val(),
            txtContactNumber: $("#txtContactNumber").val(),
            txtBldngName: $("#txtBldngName").val(),
            txtAddress:  $("#txtAddress").val(),
            txtSuburb: $("#txtSuburb").val(),
            txtCity: $("#txtCity").val(),
            txtPostal: $("#txtPostal").val(),
            cbProvince:  $("#cbProvince option:selected").val(),
            //Delivery details
            txtdContactName:  $("#txtdContactName").val(),
            txtdContactNumber: $("#txtdContactNumber").val(),
            txtdBldngName: $("#txtdBldngName").val(),
            txtdAddress:  $("#txtdAddress").val(),
            txtdSuburb: $("#txtdSuburb").val(),
            txtdCity: $("#txtdCity").val(),
            txtdPostal: $("#txtdPostal").val(),
            cbdProvince:  $("#cbdProvince option:selected").val(),
            cbdCountry:  $("#cbdCountry option:selected").val(),

            //Contact
            arrParcelList : JSON.stringify(parcelList()),
            //arrParcelList : parcelList(),
            txtParcelNotes: $("#txtParcelNotes").val(),

            //Last work experience
            ClientID: clientID,
            updateBy: appUserID
        };


        console.log(o);

        $.ajax({
            type: "POST",
            url: "../Web/app_data/service.php",
            data: $.param(o),
            dataType: "json",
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

    function parcelList()
    {
        var parcelObj = {};
        var arrParcel = new Array();

        var arrType = document.getElementsByClassName("inType");
        var arrLength = document.getElementsByClassName("inLength");
        var arrWidth = document.getElementsByClassName("inWidth");
        var arrHeight = document.getElementsByClassName("inHeight");
        var arrWeight = document.getElementsByClassName("inWeight");
        var arrContent = document.getElementsByClassName("inContent");

        for (var i = 0; i < arrType.length; i++) {

                parcelObj["Type"] = arrType[i].value;
                parcelObj["Length"] = arrLength[i].value;
                parcelObj["Width"] = arrWidth[i].value;
                parcelObj["Height"] = arrHeight[i].value;
                parcelObj["Weight"] = arrWeight[i].value;
                parcelObj["Content"] = arrContent[i].value;
                arrParcel.push(parcelObj);
                parcelObj = {};
        }


        return arrParcel;
    }

////////////////////////////////////////////////////////
//--------------- Driver Allocation  ------------------/
////////////////////////////////////////////////////////

    function onChangeAllocation(ntype) {
        if(ntype == "2"){
            console.log(clientID);
            $("#divBarcodes").removeClass("hidden");
            getBarcodes(clientID,0)
        } else{
            $("#divBarcodes").addClass("hidden");
        }
    }

    function onAllocateParcel()
    {
        var strWaybill = "0";

        if ($("#cbDriver").val() == "0") {
            showToast('warning', 'tr', "Please select a driver", "Driver");
            return;
        }

        if ($("#cbWaybill").val() == "2") {
            strWaybill = $("#cbBarcodes").val();
        }
        let o = {
            "process": "allocateParcel",
            DriverID:  $("#cbDriver").val(),
            dDeliveryDate:  $("#txtDeliveryDate").val(),
            Notes: $("#txtNotes").val(),
            strWaybill: strWaybill,
            ParcelID: inID,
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
                if(data.flag){
                    Swal.fire(
                        ''+data.title+'',
                        ''+data.msg+'',
                        ''+data.type+''
                    );
                    $('#mdlAssignParcel').modal('toggle'); 
                }else {
                    showToast(data.type,'tr',data.msg,data.title);
                }
            },
            error: OnError
        });
    }

    function getBarcodes(clientID,inRef) {

        let data1 = {
            process: "getBarcodes",
            inID: clientID,
            inRefID: inRef,};
            $("#cbBarcodes").html('');
        $.ajax({
            type:"POST",
            beforeSend: function () {
                BlockUI();
            },
            url:loginURL,
            dataType: "json",
            data: $.param(data1),
            success: function (data) {
                //console.log(data);
                $("#cbBarcodes").append('<option value="0">Select Waybill</option>');
                $.each(data,function (i,item) {
                    $("#cbBarcodes").append('<option value="' + data[i].RID + '">' + data[i].Barcode + '</option>')
                });
            },
            error: OnError,
            complete: function () {
                UnBlockUI();
            }
        });
    }

    